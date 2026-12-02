# Cruz de Odus

PWA estático em português do Brasil, com cruz de cinco posições, 16 ilustrações autorais, leitura editorial local e exportação em PNG de 1800 × 2100 px. Funciona offline após a primeira carga online completa.

## Executar

Requer Node.js 24 e npm.

```sh
npm ci
npm run dev
```

Abra o endereço exibido pelo Vite (normalmente http://127.0.0.1:5173). O service worker é habilitado somente na produção.

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run check` executa testes unitários, build e testes de navegador nessa ordem. Em Linux/CI, instale o navegador com `npx playwright install --with-deps chromium`.

Para inspecionar a produção:

```sh
npm run preview
```

Para testar também um caminho de projeto, execute `node scripts/serve-production.mjs` e visite http://127.0.0.1:4173/projeto-teste/. Esse servidor serve exclusivamente os arquivos compilados; não faz parte do app publicado.

## Publicar no GitHub Pages

O workflow em `.github/workflows/pages.yml` testa, compila, executa Chromium desktop/mobile e publica `dist/` a cada push na branch padrão. O nome da branch vem do evento do GitHub, sem fixar usuário, repositório ou branch no código. Pull requests executam verificações sem publicar. Também é possível executar em Actions → Testar e publicar no GitHub Pages → Run workflow, selecionando a branch padrão.

Na primeira configuração, selecione **Settings → Pages → Build and deployment → Source → GitHub Actions**. Faça o commit/push dos arquivos e acompanhe a execução em Actions. O endereço confirmado aparece no ambiente `github-pages`.

As ações oficiais têm versões fixadas por SHA. O job de build recebe apenas `contents: read`; o job de publicação recebe `pages: write` e `id-token: write`. Não há segredos nem chaves a configurar.

O build usa caminhos relativos (`base: './'`), navegação interna em memória e manifest com `id`, `start_url` e `scope` relativos. O mesmo artefato funciona na raiz de um repositório `usuario.github.io` e em `/nome-do-repositorio/`. Publique o conteúdo de `dist/` na raiz desejada e mantenha a barra final do endereço de entrada. Os testes verificam ambos os caminhos.

## Instalar

- Android: abra no Chrome ou Edge, toque em **Instalar app** e aceite o diálogo quando disponível. Sem diálogo, o app mostra instruções para o menu do navegador.
- iPhone/iPad: abra no Safari → Compartilhar → Adicionar à Tela de Início → Adicionar.
- Em modo standalone, a ação de instalar fica oculta. O evento `appinstalled` também a oculta.
- A confirmação “Pronto para usar offline neste navegador” aparece em Sobre esta leitura → Privacidade e uso offline depois que os recursos são armazenados.

A disponibilidade do diálogo e do compartilhamento depende do sistema. Cancelar a instalação não é tratado como instalação concluída.

## Privacidade

Data, cruz, passos e interpretação existem somente na memória da página. Não há backend, login, cookies do app, analytics, telemetria, histórico ou APIs externas. Os valores não são gravados em localStorage, sessionStorage, IndexedDB, Cache Storage, URLs, logs nem requisições.

O service worker recebe uma lista explícita dos arquivos públicos de produção. Não armazena respostas arbitrárias, URLs com parâmetros ou dados da interface. O cache é versionado pelo conteúdo do build, com prefixo exclusivo do projeto e do escopo. Atualizações removem apenas caches antigos com esse prefixo. Outros caminhos do mesmo domínio não são interceptados.

Ao limpar, recarregar ou reabrir, o campo começa vazio. Na volta da tela de detalhes, a cruz permanece enquanto a página estiver aberta. Retornos pelo cache de navegação também limpam os dados. Apenas clicar em Salvar imagem prepara o arquivo; download, compartilhamento e salvamento manual não fazem upload. Um PNG que você salvar fora do app fica sob seu controle. O provedor de hospedagem pode manter registros técnicos de acesso.

## Convenção e edição do conteúdo

Referência consultada em 02/12/2026: [Filha da Umbanda — Cabala de Odus](https://filhadaumbanda.com/cabala-de-odus-como-calcular/).

A convenção divide DD/MM/AAAA em DD, MM, AA, AA. Testa soma os segundos dígitos; nuca soma os primeiros. Fronte direita soma testa e nuca reduzidas; esquerda soma testa, nuca e direita reduzidas. Centro soma os oito dígitos originais. Somente valores maiores que 16 são reduzidos pela soma dos algarismos, repetidamente. Zero fica indefinido e bloqueia as posições dependentes, preservando as independentes.

O catálogo mantém nomes e associações dessa única referência. As quatro palavras de síntese por odu resumem temas da fonte. Projetos, relações, espiritualidade e perguntas são exercícios editoriais originais do aplicativo. Não representam ensinamentos religiosos adicionais. Nenhum resultado determina o orixá de cabeça; existem variações entre tradições.

- `src/calculation.ts`: validação civil local, cálculo único e explicação dos passos; papéis das posições.
- `src/catalog.ts`: nomes, associações, sínteses, forças, desafios e reflexões. Catálogo tipado e revisável.
- `src/reading.ts`: centro como ponto inicial, testa para projetos, agrupamento de odus repetidos e indicação das posições que motivam cada reflexão.
- `src/art.ts`: 16 ilustrações vetoriais autorais de natureza, embutidas no JavaScript. Não são grafismos rituais. Repetições usam exatamente a mesma arte.
- `src/export.ts`: composição independente em canvas a partir do resultado já calculado; não captura a tela.
- `src/main.ts` e `src/style.css`: textos da interface, acessibilidade e identidade visual.
- `scripts/generate-assets.mjs`: fonte dos ícones. `npm run assets` regenera PNGs reais de 32, 180, 192 e 512 px. Os ícones prontos estão versionados em `public/icons/`.
- `scripts/build-pwa.mjs`: lista pública de cache, hash de versão e service worker.

Fontes do sistema (Georgia e Arial/Helvetica). Não há fontes ou ilustrações remotas. O Rollup usa sua distribuição oficial em WebAssembly para permitir o build em ambientes Windows que bloqueiam módulos nativos.

## Verificações e limites

A suíte unitária cobre os dois exemplos exigidos, todos os resultados de 1 a 16, reduções, passos, anos bissextos, calendário impossível, futuro, vazio, zeros e colunas indefinidas, além da integridade do catálogo.

A suíte Playwright testa o build de produção em Chromium desktop e mobile: calendário, cinco pontos com teclado/foco, leitura integrada, repetição de odus, limpeza/recarga, PNG real, nova leitura offline, ausência de requisições após entrada da data, armazenamento vazio, ícones, manifest, escopos raiz/projeto, isolamento do cache e instruções de instalação. Axe verifica regras WCAG A/AA nas telas e diálogo. Há teste específico da limpeza dos caches antigos no upgrade.

Os testes usam datas sintéticas dos exemplos. Screenshots, PNGs e traces ficam em `test-results/` e não são enviados ao repositório. Emulação de iPhone verifica as instruções e o fallback, mas não substitui Safari real. Instalação nativa, compartilhamento pelo sistema, VoiceOver/TalkBack e funcionamento prolongado em aparelhos Android/iOS físicos precisam de validação em aparelho.

Código e ilustrações autorais estão sob a licença MIT. A referência externa mantém seus próprios direitos; não foram copiadas suas imagens.
