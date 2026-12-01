import test from "node:test";
import assert from "node:assert/strict";
import {
  buildPixPayload,
  parsePixPayload,
  validatePixPayload,
  crc16,
  encodeTLV,
  decodeTLV,
} from "../dist/index.js";

test("crc16 gera 4 caracteres hex", () => {
  assert.match(crc16("teste"), /^[0-9A-F]{4}$/);
});

test("encodeTLV / decodeTLV roundtrip", () => {
  const encoded = encodeTLV("26", "br.gov.bcb.pix");
  const decoded = decodeTLV(encoded);
  assert.equal(decoded.length, 1);
  assert.equal(decoded[0].id, "26");
  assert.equal(decoded[0].value, "br.gov.bcb.pix");
});

test("build + validate + parse (roundtrip)", () => {
  const payload = buildPixPayload({
    key: "raihnodev@gmail.com",
    merchantName: "RaihNoDev",
    merchantCity: "Sao Paulo",
    amount: 49.9,
    description: "Plano Pro",
    txid: "pedido123",
  });

  assert.equal(validatePixPayload(payload), true);

  const parsed = parsePixPayload(payload);
  assert.equal(parsed.key, "raihnodev@gmail.com");
  assert.equal(parsed.amount, 49.9);
  assert.equal(parsed.merchantName, "RAIHNODEV");
  assert.equal(parsed.merchantCity, "SAO PAULO");
  assert.equal(parsed.txid, "pedido123");
  assert.equal(parsed.country, "BR");
  assert.equal(parsed.currency, "986");
});

test("payload sem valor é válido e amount fica undefined", () => {
  const payload = buildPixPayload({
    key: "11999999999",
    merchantName: "Loja",
    merchantCity: "Rio",
  });
  assert.equal(validatePixPayload(payload), true);
  assert.equal(parsePixPayload(payload).amount, undefined);
});

test("payload inválido retorna false", () => {
  assert.equal(validatePixPayload("000201..."), false);
});
