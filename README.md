# Prospectos MVP

Dashboard local para organizar leads de prospecção e copiar mensagens em português.

## Rodar

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`. Os dados ficam no `localStorage` do navegador, sem banco ou API paga. Use **Novo lead**, altere os campos, filtre por status/prioridade e copie a mensagem. Exporte JSON para backup e importe-o na aba **Importar dados**.

O projeto é standalone e pode ser publicado na Vercel como um app Next.js. A busca de leads pode ser feita manualmente no Google Maps/Instagram respeitando os termos de uso; não há scraping automático nem chaves de API embutidas.

## Geração opcional com IA

Configure no `.env.local` ou nas variáveis da Vercel: `OPENAI_API_KEY`, `OPENAI_BASE_URL` (opcional, padrão `https://api.openai.com/v1`) e `OPENAI_MODEL` (opcional, padrão `gpt-4o-mini`). A chave permanece no servidor pela rota `/api/generate`.
