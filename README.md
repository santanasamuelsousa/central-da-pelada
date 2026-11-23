# Sistema de Peladas — base Vite + React

Projeto inicial com a tela independente de listagem de jogadores e identidade visual inspirada no documento original.

## Requisitos
- Node.js LTS instalado (inclui npm)
- VS Code

## Executar
1. Extraia a pasta do projeto.
2. Abra a pasta `peladas-vite` no VS Code.
3. Abra o terminal integrado (`Terminal > New Terminal`).
4. Execute `npm install`.
5. Execute `npm run dev`.
6. Abra no navegador o endereço local exibido pelo Vite (normalmente http://localhost:5173).

## Verificar versão de produção
- `npm run build`
- `npm run preview`

## Identidade visual
- Fontes: Archivo Black, JetBrains Mono e Newsreader (Google Fonts; requer internet para carregar).
- Cores: papel `#E5E2DC`, tinta `#181818`, carmim `#C81E1E`, verde pinheiro `#166534`.
- Tailwind CSS 3 configurado em `tailwind.config.js` e `postcss.config.js`.

Os jogadores de exemplo estão em `src/App.jsx`. Não há integração entre telas, banco de dados, autenticação ou persistência nesta etapa.
