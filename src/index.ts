/**
 * pix-utils — Gerador, parser e validador de BR Code (Pix).
 * Sem dependências. TypeScript.
 */

export interface TLV {
  id: string;
  value: string;
}

/** Codifica um campo TLV (ID 2 dígitos + tamanho 2 dígitos + valor). */
export function encodeTLV(id: string, value: string): string {
  const len = value.length.toString().padStart(2, "0");
  return `${id}${len}${value}`;
}

/** Decodifica uma string TLV em uma lista de campos. */
export function decodeTLV(payload: string): TLV[] {
  const fields: TLV[] = [];
  let i = 0;
  while (i + 4 <= payload.length) {
    const id = payload.slice(i, i + 2);
    const len = Number(payload.slice(i + 2, i + 4));
    if (!Number.isInteger(len) || len < 0) break;
    const value = payload.slice(i + 4, i + 4 + len);
    fields.push({ id, value });
    i += 4 + len;
  }
  return fields;
}

/** Calcula o CRC16-CCITT (0x1021, init 0xFFFF) exigido pelo BR Code. */
export function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export interface PixPayloadInput {
  /** Chave Pix (CPF/CNPJ/email/telefone/aleatória). */
  key: string;
  /** Nome do recebedor (máx. 25 caracteres). */
  merchantName: string;
  /** Cidade do recebedor (máx. 15 caracteres). */
  merchantCity: string;
  /** Valor em reais (opcional). */
  amount?: number;
  /** Descrição (opcional, máx. 72 caracteres). */
  description?: string;
  /** Identificador da transação (opcional). */
  txid?: string;
}

function sanitizeText(value: string, max: number): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, "")
    .trim()
    .toUpperCase()
    .slice(0, max);
}

/** Gera o payload "Copia e Cola" do Pix (BR Code). */
export function buildPixPayload(input: PixPayloadInput): string {
  const merchantAccount =
    encodeTLV("00", "br.gov.bcb.pix") +
    encodeTLV("01", input.key) +
    (input.description ? encodeTLV("02", input.description.slice(0, 72)) : "");

  const amountField =
    input.amount && input.amount > 0 ? encodeTLV("54", input.amount.toFixed(2)) : "";

  const txid = (input.txid || "***").slice(0, 25) || "***";
  const additionalData = encodeTLV("62", encodeTLV("05", txid));

  const payload =
    encodeTLV("00", "01") +
    encodeTLV("26", merchantAccount) +
    encodeTLV("52", "0000") +
    encodeTLV("53", "986") +
    amountField +
    encodeTLV("58", "BR") +
    encodeTLV("59", sanitizeText(input.merchantName, 25)) +
    encodeTLV("60", sanitizeText(input.merchantCity, 15)) +
    additionalData +
    "6304";

  return payload + crc16(payload);
}

export interface ParsedPixPayload {
  key?: string;
  description?: string;
  amount?: number;
  merchantName?: string;
  merchantCity?: string;
  country?: string;
  currency?: string;
  txid?: string;
}

/** Faz o parse de um payload Pix em um objeto. */
export function parsePixPayload(payload: string): ParsedPixPayload {
  const top = new Map(decodeTLV(payload).map((f) => [f.id, f.value]));
  const result: ParsedPixPayload = {};

  if (top.has("59")) result.merchantName = top.get("59");
  if (top.has("60")) result.merchantCity = top.get("60");
  if (top.has("58")) result.country = top.get("58");
  if (top.has("53")) result.currency = top.get("53");
  if (top.has("54")) result.amount = Number(top.get("54"));

  const merchantAccount = top.get("26");
  if (merchantAccount) {
    const inner = new Map(decodeTLV(merchantAccount).map((f) => [f.id, f.value]));
    if (inner.has("01")) result.key = inner.get("01");
    if (inner.has("02")) result.description = inner.get("02");
  }

  const additional = top.get("62");
  if (additional) {
    const inner = new Map(decodeTLV(additional).map((f) => [f.id, f.value]));
    if (inner.has("05")) result.txid = inner.get("05");
  }

  return result;
}

/** Valida o CRC16 de um payload Pix. */
export function validatePixPayload(payload: string): boolean {
  if (payload.length < 8) return false;
  const body = payload.slice(0, -4);
  const given = payload.slice(-4).toUpperCase();
  return crc16(body) === given;
}
