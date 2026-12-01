<div align="center">

# pix-utils

**Gerador, parser e validador de BR Code (Pix) — sem dependências.**

[![CI](https://img.shields.io/github/actions/workflow/status/RaihNoDev2/pix-utils/ci.yml?style=for-the-badge&labelColor=0D1117&logo=github)](../../actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-DC5368?style=for-the-badge&labelColor=0D1117)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0D1117)](https://www.typescriptlang.org)
[![Zero deps](https://img.shields.io/badge/dependencies-0-9F3047?style=for-the-badge&labelColor=0D1117)](#)
[![Tests](https://img.shields.io/badge/tests-node%3Atest-9F3047?style=for-the-badge&labelColor=0D1117)](#)

</div>

---

## ✨ O que faz

- 🔧 **Gera** o payload "Copia e Cola" do Pix (BR Code / EMV)
- 🔍 **Faz parse** de qualquer BR Code em um objeto tipado
- ✅ **Valida** o CRC16 de um payload
- 🪶 **Zero dependências** — funciona em Node, Deno, Bun e browsers
- 📦 **TypeScript** com tipos completos

## 📦 Instalação

```bash
npm install @raihnodev/pix-utils
```

## 🚀 Uso

```ts
import { buildPixPayload, parsePixPayload, validatePixPayload } from "@raihnodev/pix-utils";

// Gerar um Pix de R$ 49,90
const payload = buildPixPayload({
  key: "raihnodev@gmail.com",
  merchantName: "RaihNoDev",
  merchantCity: "Sao Paulo",
  amount: 49.9,
  description: "Plano Pro",
  txid: "pedido123",
});

console.log(payload); // 00020126...6304ABCD

// Validar
validatePixPayload(payload); // true

// Fazer parse
parsePixPayload(payload);
// {
//   key: "raihnodev@gmail.com",
//   amount: 49.9,
//   merchantName: "RAIHNODEV",
//   merchantCity: "SAO PAULO",
//   txid: "pedido123",
//   country: "BR",
//   currency: "986"
// }
```

## 🧩 API

| Função | Descrição |
|--------|-----------|
| `buildPixPayload(input)` | Gera o BR Code (Copia e Cola). |
| `parsePixPayload(payload)` | Extrai os campos de um BR Code. |
| `validatePixPayload(payload)` | Valida o CRC16 do payload. |
| `encodeTLV(id, value)` | Codifica um campo TLV. |
| `decodeTLV(payload)` | Decodifica TLV em lista de campos. |
| `crc16(text)` | Calcula o CRC16-CCITT. |

## 🧪 Testes

```bash
npm install
npm test
```

## 📄 Licença

MIT © [RaihNoDev](https://github.com/RaihNoDev2)
