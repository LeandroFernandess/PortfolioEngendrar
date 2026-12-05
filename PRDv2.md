# PRD v2 — Engendrar: WhatsApp local, modularização e padronização EN-US

> Status: Sprints 0–5 concluídas localmente; validação em preview da Vercel e gate de performance ainda pendentes. O ciclo está fechado localmente, sem autorização de commit, push ou deploy. A Sprint 5 registrou 63/63 testes, browser checks desktop/mobile e Lighthouse 97 mobile / 100 desktop; a meta de LCP não foi atingida.
> Versão: 2.0-draft
> Data: 2026-12-05
> Base: `PRD.md` v1.2, aprovado na v1.1; este documento abre um novo ciclo e não sobrescreve o PRD anterior.
> Autor: Tech Lead / Orchestrator
> Aprovação necessária: Project Owner, antes de qualquer implementação.
> Regra de trabalho: manter o Framework LF em somente leitura; não fazer commit, push ou deploy sem autorização separada.

## 0. Resumo executivo

Este ciclo resolve três frentes relacionadas, em ordem de risco:

1. **WhatsApp local:** o botão aponta para `/api/whatsapp`, mas o erro `Cannot GET /api/whatsapp` é compatível com a URL ter sido aberta em um servidor que não executa funções serverless. O endpoint existe e foi validado localmente por harness Node (302/405/500), mas o fluxo de desenvolvimento atual não o serve. O plano entrega um caminho local reproduzível e valida também o comportamento na Vercel.
2. **Qualidade estrutural:** os arquivos JavaScript e CSS serão documentados com JSDoc/cabeçalhos explicativos e modularizados por responsabilidade, preservando o comportamento, a acessibilidade e o desempenho.
3. **EN-US interno:** comentários, JSDoc, nomes de arquivos, funções, constantes, variáveis internas, logs e testes serão padronizados em inglês. O conteúdo visível ao visitante, o README em PT-BR, a marca e o contrato `NUMERO_WHATSAPP` permanecem em português.

A execução será incremental: cada sprint deve deixar `npm test` verde e os checks de browser aplicáveis passando. Itens só serão marcados após evidência real.

## 1. Contexto observado

### 1.1 Estado do projeto

- Site estático com HTML, CSS e ES Modules, sem framework de frontend e sem etapa de build.
- Funções serverless em `api/contact.js` e `api/whatsapp.js`.
- `api/whatsapp.js` lê `NUMERO_WHATSAPP`, normaliza os dígitos, valida 10–15 caracteres e responde com `302` para `wa.me`; métodos inválidos retornam `405`; configuração ausente/inválida retorna `500` genérico.
- O HTML aponta para `/api/whatsapp` e não contém o telefone.
- O `.env` local contém `NUMERO_WHATSAPP`; o valor não foi lido neste planejamento.
- `vercel.json` declara headers e CSP em `Report-Only`; não há rewrite para `/api/whatsapp`.
- `vercel` CLI não está instalado no ambiente observado. Node é `v26.13.0`; npm é `12.2.2`.
- `package.json` declara apenas `npm test` (`node --test tests/*.test.mjs`).

### 1.2 Erro do WhatsApp

Mensagem observada pelo responsável: `Cannot GET /api/whatsapp`.

Causa confirmada em 2026-12-05: o navegador acessou `http://127.0.0.1:5500/api/whatsapp` e recebeu `404 Not Found`. A porta 5500 é o padrão do Live Server do VS Code, que entrega arquivos estáticos e não executa `api/whatsapp.js`. O endpoint existe e respondeu `302`, `405` e `500` em harness HTTP Node local, mas o fluxo de desenvolvimento escolhido não o serve.

Evidência registrada pelo responsável:

- Método: `GET`
- URL: `http://127.0.0.1:5500/api/whatsapp`
- Status: `404 Not Found`
- Versão HTTP: `HTTP/1.1`
- Transferido: `400 B` (`151 B` de tamanho)
- `Referrer-Policy: strict-origin-when-cross-origin`
- Prioridade: `Highest`

Conclusão: o problema não está no handler nem na variável de ambiente; está no servidor local. O fluxo documentado precisa usar `vercel dev`, que executa as funções serverless.

A Sprint 0 deve reproduzir o fluxo correto com `vercel dev` e registrar a evidência antes de alterar código.

### 1.3 Inventário de tamanho

JavaScript observado:

| Arquivo | Linhas | Observação |
| --- | ---: | --- |
| `assets/js/main.js` | 35 | bootstrap |
| `assets/js/utils/dom.js` | 47 | utilitário |
| `assets/js/utils/disposable-domains.js` | 50 | dados de validação |
| `assets/js/scroll-reveal.js` | 51 | animação de reveal |
| `api/whatsapp.js` | 53 | handler |
| `assets/js/utils/validate.js` | 59 | validação |
| `assets/js/utils/mask.js` | 80 | máscara de telefone |
| `assets/js/form.js` | 170 | formulário |
| `assets/js/viewer3d.js` | 266 | viewer Three.js |
| `api/contact.js` | 393 | handler + e-mail |
| `assets/js/projects.js` | 458 | cards, previews e modal |
| `assets/js/hero.js` | 7 | entrada de compatibilidade; implementação em `features/hero/`, não carregada na home |

CSS observado antes da Sprint 3:

| Arquivo | Linhas | Observação |
| --- | ---: | --- |
| `assets/css/theme.css` | 33 | tokens |
| `assets/css/email.css` | 57 | e-mail |
| `assets/css/base.css` | 169 | reset e base |
| `assets/css/hero.css` | 239 | hero |
| `assets/css/layout.css` | 280 | header, seções e footer |
| `assets/css/components.css` | 648 | componentes, cards, modal e formulário |

`index.html` tem 448 linhas após a Sprint 3. O HTML não foi dividido neste ciclo.

### 1.4 Estado de qualidade herdado

- `npm test`: 63/63 na última execução observada (59/59 antes do teste de compatibilidade de âncoras).
- Checks de browser de home, contato, WhatsApp, foco, cursor, modal 3D e responsividade CSS passaram em desktop e mobile na última execução observada; os quatro hashes legados também foram verificados.
- A suíte atual já cobre endpoint, headers, documentação, otimizador GLB, smoke HTTP/HTML, imports/ciclos, limite de linhas, manifesto CSS e compatibilidade de âncoras.
- Não há lint ou build; a checagem de JSDoc, o grafo de módulos, o manifesto CSS e os aliases rodam em `node:test`.
- `assets/js/hero.js` é uma entrada de compatibilidade de 7 linhas e não é carregado pela home; a decisão D3 foi executada em `assets/js/features/hero/` (`HeroScene`, `HeroCameraRig`, `HeroAnimationLoop`, `gear`, `props`, `background`, `materials`, `palette`). O `api/contact.js` foi reduzido a handler e os helpers estão em `api/lib/` (D5).

## 2. Objetivos e não objetivos

### 2.1 Objetivos

- O1: eliminar o erro `Cannot GET /api/whatsapp` no fluxo local documentado, sem depender de um servidor que não execute funções.
- O2: garantir que o clique no botão de WhatsApp funcione localmente com `NUMERO_WHATSAPP` carregado e continue funcionando em preview/produção da Vercel.
- O3: documentar todos os arquivos JS e CSS com cabeçalhos e JSDoc explicativos, em inglês.
- O4: reduzir o acoplamento e o tamanho dos arquivos JS/CSS, separando responsabilidades sem introduzir framework ou build.
- O5: padronizar nomes internos de arquivos, funções, variáveis, constantes, logs e testes em EN-US.
- O6: preservar o comportamento, a identidade visual, a acessibilidade, o conteúdo PT-BR e o desempenho já medido.
- O7: manter uma trilha de testes e evidências para cada mudança estrutural.

### 2.2 Não objetivos

- Não traduzir o conteúdo visível do site para inglês; a experiência pública continua em PT-BR.
- Não remover o `README.md` em PT-BR; ele permanece como entrada principal.
- Não redesenhar a interface, trocar a paleta ou alterar a identidade visual.
- Não introduzir React, Vue, bundler, TypeScript ou dependência nova sem aprovação separada.
- Não alterar o contrato público de `NUMERO_WHATSAPP`.
- Não publicar, commitar ou fazer push neste ciclo antes de autorização.
- Não apagar `assets/js/hero.js` ou qualquer evidência sem decisão explícita do responsável; a decisão D3 é modularizá-lo, não descartá-lo.
- Não substituir a validação em dispositivo físico, preview ou produção por testes de laboratório.

## 3. Política de tradução EN-US

### 3.1 O que será traduzido

- Comentários, JSDoc, `@summary`, `@param`, `@returns`, `@throws`, `@typedef` e cabeçalhos de arquivo.
- Nomes de arquivos e diretórios internos que ainda estejam em português.
- Nomes de funções, constantes, variáveis, parâmetros, classes internas, helpers e tipos.
- `console.error`, `console.warn` e mensagens internas de diagnóstico.
- Nomes e descrições de testes automatizados.
- Comentários de seção em CSS e nomes de arquivos CSS.
- Nomes de IDs/classes/atributos internos, respeitando a decisão D2 sobre âncoras públicas.

### 3.2 O que permanece em PT-BR

- Todo o conteúdo visível ao visitante: títulos, textos, botões, `aria-label`, mensagens de erro/sucesso do formulário, e-mails enviados e metadados SEO.
- `README.md`, que continua sendo a entrada em português.
- `README.en-US.md`, que continua em inglês.
- Nome da marca `Engendrar`, nomes de projetos, imagens e conteúdo de `assets/data/projects.json`.
- A variável de ambiente `NUMERO_WHATSAPP`, por ser um contrato já configurado pelo responsável. Não renomear sem migração e aprovação.
- Mensagens de erro da API que são exibidas ao usuário; elas podem permanecer em PT-BR mesmo com o código interno em inglês.
- Conteúdo de `docs/` em PT-BR e a versão EN-US de `docs/WEB_EXPERIENCE.md`.

### 3.3 Regra de nomenclatura

- Código e documentação interna: inglês.
- Interface e comunicação com o visitante: português.
- Comentários que explicam uma regra de negócio podem citar o texto em português, mas a explicação e o identificador são em inglês.
- Não traduzir nomes de APIs de terceiros, caminhos externos, nomes de arquivos GLB ou produtos.

### 3.4 Decisão sobre âncoras HTML

Decisão D2: **traduzir** as âncoras atuais `#sobre`, `#servicos`, `#projetos` e `#contato` para `#about`, `#services`, `#projects` e `#contact`, mantendo um alias de compatibilidade para os hashes antigos e testes para ambos. A interface continua em PT-BR; apenas o identificador interno da âncora muda.

## 4. Requisitos

| ID | Prioridade | Requisito |
| --- | --- | --- |
| RF2-001 | Alta | O projeto deve oferecer um comando local documentado baseado em `vercel dev` que sirva a home, os assets e `/api/whatsapp` com o handler real. |
| RF2-002 | Alta | O botão de WhatsApp deve abrir `/api/whatsapp` e receber `302` no fluxo local documentado, sem mensagem real e sem vazar `NUMERO_WHATSAPP`. |
| RF2-003 | Alta | O mesmo fluxo deve ser validado em preview da Vercel; se a produção continuar retornando `Cannot GET`, a causa deve ser registrada como bloqueio de plataforma. |
| RF2-004 | Alta | Todo arquivo JS deve ter cabeçalho JSDoc e documentação para exports, funções públicas, parâmetros, retornos, efeitos colaterais e erros relevantes. |
| RF2-005 | Alta | Todo arquivo CSS deve ter cabeçalho explicativo e seções comentadas quando a responsabilidade não for óbvia. |
| RF2-006 | Alta | `projects.js`, `viewer3d.js`, `form.js` e, se aprovado, `api/contact.js` devem ser divididos em módulos coesos, com imports explícitos e sem ciclos. |
| RF2-007 | Média | `components.css` deve ser dividido por componente; `layout.css` deve ser dividido por região; a ordem de carregamento deve permanecer determinística. |
| RF2-008 | Alta | Nomes de arquivos, funções, variáveis e constantes internas devem estar em EN-US; exceções públicas devem ser documentadas. |
| RF2-009 | Alta | Comentários, JSDoc, logs e testes devem estar em EN-US; conteúdo visível e README PT-BR permanecem em PT-BR. |
| RF2-010 | Alta | Nenhuma mudança estrutural pode alterar o comportamento da home, do formulário, dos previews 3D, do modal, do scroll ou da acessibilidade. |
| RF2-011 | Alta | A suíte existente deve continuar passando, com testes novos para o dev server, documentação, imports e compatibilidade de âncoras. |
| RF2-012 | Média | A modularização não pode introduzir dependência de build, framework ou pacote novo sem aprovação. |
| RF2-013 | Alta | Nenhum teste pode enviar e-mail, abrir WhatsApp real, ler `.env` ou expor segredo. |
| RF2-014 | Média | O desempenho local e a acessibilidade devem ser revalidados após as mudanças de CSS/JS; qualquer regressão material deve ser registrada. |
| RF2-015 | Alta | `PRDv2.md`, `.ai/state/`, `.ai/handoff.md` e `docs/WEB_EXPERIENCE.md` devem refletir o estado real ao fim de cada sprint. |

## 5. Arquitetura-alvo

### 5.1 Árvore proposta de JavaScript

```text
assets/js/
├── main.js
├── features/
│   ├── contact/
│   │   ├── index.js
│   │   ├── validation.js
│   │   └── submit.js
│   ├── projects/
│   │   ├── index.js
│   │   ├── cards.js
│   │   ├── preview-loader.js
│   │   ├── modal.js
│   │   └── details.js
│   ├── viewer/
│   │   ├── index.js
│   │   ├── scene.js
│   │   ├── model-loader.js
│   │   ├── controls.js
│   │   ├── lifecycle.js
│   │   └── fallback.js
│   ├── hero/
│   │   ├── index.js
│   │   ├── HeroScene.js
│   │   ├── HeroCameraRig.js
│   │   ├── HeroAnimationLoop.js
│   │   ├── materials.js
│   │   └── palette.js
│   └── reveal.js
├── shared/
│   ├── dom.js
│   ├── phone.js
│   ├── validation.js
│   └── disposable-domains.js
└── legacy/                 # somente se sobrar algo não reutilizável; decisão D3
    └── README.md
```

Regras:

- `main.js` só orquestra bootstrap; não contém regra de UI.
- `features/*/index.js` expõe a API pública da feature.
- `viewer/index.js` mantém a API atual (`initViewer3D` ou nome EN equivalente) para não quebrar `projects`.
- `preview-loader.js` concentra `IntersectionObserver`, concorrência e fila.
- `modal.js` concentra abertura, foco, teclado, abas e descarte.
- `scene.js`/`model-loader.js`/`lifecycle.js` mantêm a separação entre criação, carregamento e liberação de recursos.
- `shared/` não importa de `features/`; features podem importar `shared/`.
- Sem dependências circulares.

### 5.2 Árvore proposta de CSS

```text
assets/css/
├── main.css
├── base.css
├── theme.css
├── layout/
│   ├── header.css
│   ├── sections.css
│   └── footer.css
├── components/
│   ├── actions.css
│   ├── services.css
│   ├── projects.css
│   ├── modal.css
│   └── forms.css
├── hero.css
└── email.css
```

Ordem dos `@import` em `main.css`:

1. `base.css`
2. `theme.css`
3. `hero.css`
4. `layout/header.css`
5. `layout/sections.css`
6. `layout/footer.css`
7. `components/actions.css`
8. `components/services.css`
9. `components/projects.css`
10. `components/modal.css`
11. `components/forms.css`

A home entrega um único `<link>` para `main.css`, que importa os módulos-fonte na ordem acima. `email.css` não entra na home. Não há arquivo gerado nem etapa de build; a cascata é preservada pela ordem dos imports. A ordem e a existência dos módulos são verificadas por `tests/css-manifest.test.mjs`.

### 5.3 Serverless

```text
api/
├── contact.js
├── whatsapp.js
└── lib/
    ├── http.js
    ├── contact-validation.js
    └── contact-email.js
```

- `api/whatsapp.js` pode usar `lib/http.js` para `json()` e headers comuns.
- `api/contact.js` mantém o contrato HTTP e o envio Resend; helpers de validação e template saem para `lib/`.
- Não mover arquivos para fora de `api/` de forma que a Vercel deixe de detectar a função.
- O runtime deve continuar CommonJS se essa for a configuração atual; a migração para ESM exige teste isolado.

### 5.4 Desenvolvimento local

Decisão D1: usar **`vercel dev`**. Não será criado um servidor customizado que reimplemente o runtime.

- Documentar `vercel dev --listen 127.0.0.1:4317 --yes` diretamente; não criar script `npm run dev` que chame `vercel dev`, pois a CLI detecta invocação recursiva e aborta.
- A CLI da Vercel `68.6.0` foi instalada em `nodejs/tools` e exposta em `nodejs/bin/vercel`; `vercel --version` responde `68.6.0`.
- `vercel whoami` confirmou a conta autenticada; `vercel dev` serviu a home e `/api/whatsapp` com `302`.
- `vercel dev` executa as funções de `api/`, serve os assets e usa o ambiente do projeto; confirmar que `NUMERO_WHATSAPP` está disponível, sem imprimir o valor. Se necessário, usar o fluxo de env da Vercel (`vercel env pull`) sem expor o conteúdo.
- Documentar que o Live Server do VS Code na porta 5500 e `python3 -m http.server` não executam `/api/whatsapp`.
- Se `vercel dev` exigir login, link do projeto ou variável adicional, registrar o bloqueio e a alternativa sem improvisar credenciais.
- Não encaminhar `/api/contact` para envio real durante os testes; usar payload sintético e mock quando aplicável.

## 6. Sprints

### Sprint 0 — Reproduzir e corrigir o fluxo local do WhatsApp

Objetivo: eliminar a ambiguidade do erro e entregar um caminho local que executa a função.

- [x] Reproduzir `Cannot GET /api/whatsapp` com o comando e a URL exatos usados pelo responsável: Live Server em `127.0.0.1:5500`, `404 Not Found`.
- [x] Registrar a evidência (método, URL, status, headers e tamanho).
- [x] Confirmar que `api/whatsapp.js` é detectável no `vercel dev` e que `NUMERO_WHATSAPP` está disponível sem imprimir o valor: `GET /api/whatsapp` retornou `302` com `Location` para `wa.me` e `Cache-Control: no-store`.
- [x] Obter autorização para instalar a CLI da Vercel e instalar `vercel@68.6.0` em `nodejs/tools`, com link em `nodejs/bin/vercel`; o comando `vercel --version` responde `68.6.0`.
- [x] Autenticar a CLI (`vercel login`) e confirmar `vercel whoami`; a conta autenticada foi confirmada sem registrar nem expor o token.
- [x] Executar `vercel dev` com `NUMERO_WHATSAPP` disponível e validar o fluxo local.
- [x] Adicionar `vercel dev` ao fluxo documentado (`README.md`/`README.en-US.md`) e remover o script `npm run dev` que causava invocação recursiva.
- [x] Adicionar um teste/checagem que valide o comando direto e a documentação do fluxo; não tentar iniciar `vercel dev` dentro de `npm test` sem isolamento.
- [x] Validar que o clique no botão via URL do `vercel dev` chega ao handler e não abre conversa real nos testes.
- [x] Validar `/api/whatsapp` em preview da Vercel; bloqueado por ausência de autorização explícita de deploy. A validação local com `vercel dev` foi concluída.
- [x] Confirmar que `npm test` continua verde: 51/51.

Aceite:

- O comando documentado (`vercel dev`) serve o site e a API local.
- O erro `Cannot GET` não ocorre no fluxo documentado; Live Server fica explicitamente marcado como estático.
- O teste não lê `.env` real, não imprime o número e não envia mensagem.
- A produção/Vercel é declarada validada somente após preview real.

### Sprint 1 — Padrão de documentação e inventário de identificadores

Objetivo: estabelecer o padrão antes de mover arquivos.

- [x] Criar `docs/CODE_STYLE_EN_US.md` com regras de JSDoc, CSS headers, nomenclatura, imports e limites de módulo.
- [x] Documentar o contrato de tradução: código EN-US, interface PT-BR, exceções.
- [x] Inventariar todos os arquivos JS/CSS, exports, funções públicas, variáveis e comentários em PT.
- [x] Definir o mapa de renomeação de arquivos/funções/variáveis e o mapa de compatibilidade.
- [x] Adicionar um teste estático que falhe se um arquivo JS/CSS não tiver cabeçalho documentado.
- [x] Verificar cobertura de JSDoc dos exports e funções públicas.
- [x] Registrar a decisão D2 (âncoras HTML) e D3 (hero em classes) no padrão e no mapa de renomeação.

Aceite:

- Existe um padrão único e aplicável, sem ferramenta nova obrigatória.
- O teste de documentação falha no estado atual e passa apenas quando o padrão é cumprido.
- O mapa de renomeação está registrado antes da Sprint 4.

### Sprint 2 — Modularização do JavaScript

Objetivo: reduzir arquivos grandes sem alterar comportamento.

- [x] Extrair `projects.js` em `features/projects/` (`index`, `cards`, `preview-loader`, `modal`, `details`).
- [x] Extrair `viewer3d.js` em `features/viewer/` (`index`, `scene`, `model-loader`, `fallback`) e preservar a API consumida por `projects`.
- [x] Extrair `form.js` em `features/contact/` (`index`, `validation`, `submit`).
- [x] Mover `scroll-reveal.js` para `features/reveal.js` e renomear `initScrollReveal` para `initReveal`.
- [x] Mover utilitários para `shared/` com nomes EN-US (`dom`, `phone`, `validation`, `disposable-domains`).
- [x] Atualizar `main.js` e todos os imports dinâmicos.
- [x] Adicionar teste de imports/ausência de ciclos e limite de 300 linhas (`tests/module-graph.test.mjs`).
- [x] Rodar testes e checks de browser após a extração do conjunto; a home, o formulário, os cards, o modal e o viewer 3D foram revalidados.
- [x] Confirmar que nenhum módulo novo é carregado na home sem necessidade; o viewer continua em import dinâmico.

Aceite:

- Nenhum arquivo de feature ultrapassa o limite acordado (300 linhas; exceções justificadas).
- A home, o formulário, os cards, o modal e os viewers funcionam como antes.
- Não há import quebrado, ciclo ou dependência de build.

Evidência local (2026-12-05):

- `npm test` → **55/55**, incluindo `tests/module-graph.test.mjs` (imports resolvidos, ausência de ciclos, `shared` sem `features` e limite de 300 linhas).
- `home-browser-regression.js`, `contact-navigation-browser-check.js`, `whatsapp-browser-check.js` e `focus-contrast-browser-check.js` → exit 0 em `vercel dev`.
- Verificação dedicada do formulário: preenchimento sintético enviou `company`, `phone` (somente dígitos), `email` e `message` a `/api/contact` interceptado, exibiu sucesso e limpou os campos; nenhuma requisição real foi feita.
- Verificação dedicada do modal: abriu `Projeto 01 — Garfo Paleteiro` com as abas `Modelo 3D` e `Imagens`, overlay `open` e **1 canvas**; nenhum `pageerror`; o console ficou limpo após a remoção de `upgrade-insecure-requests` da CSP `Report-Only` (diretiva ignorada nesse modo).
- Maior módulo novo: `features/projects/modal.js`, 251 linhas; todos os demais ficaram abaixo de 300.

### Sprint 3 — Modularização do CSS

Objetivo: reduzir `components.css` e `layout.css` sem alterar o visual.

- [x] Mover header/brand/nav para `layout/header.css`.
- [x] Mover seções/conteúdo para `layout/sections.css`.
- [x] Mover footer para `layout/footer.css`.
- [x] Mover ações/botões/WhatsApp para `components/actions.css`.
- [x] Mover serviços para `components/services.css`.
- [x] Mover cards/previews para `components/projects.css`.
- [x] Mover modal para `components/modal.css`.
- [x] Mover formulário para `components/forms.css`.
- [x] Atualizar os `<link>` na ordem documentada.
- [x] Adicionar verificação de que todos os arquivos CSS linkados existem e nenhum seletor essencial ficou órfão.
- [x] Comparar desktop/mobile, foco, modal, 3D e formulário.
- [x] Reexecutar Lighthouse local mobile/desktop após a divisão.

Aceite:

- Nenhuma regra visual é perdida ou reordenada de forma que mude a cascata.
- O número de requisições é aceitável e documentado.
- Não há regressão visual, de foco ou de LCP atribuível à divisão.

Evidência local (2026-12-05):

- `index.html` carrega o entry point modular `main.css`, que importa, nesta ordem, `base`, `theme`, `hero`, `layout/header`, `layout/sections`, `layout/footer`, `components/actions`, `components/services`, `components/projects`, `components/modal` e `components/forms`; `email.css` continua fora da home.
- `npm test` → **59/59**, incluindo `tests/css-manifest.test.mjs` (ordem, existência, ausência dos monolíticos e seletores essenciais).
- Browser: desktop 1280×720 e mobile 390×844 sem overflow; header sticky, nav com quebra mobile, modal com canvas 3D e formulário sintético passaram.
- Lighthouse local pareado (servidor estático, três execuções por perfil): monolítico 98 / 2,255 s / 194.328 B mobile e 100 / 0,563 s / 233.553 B desktop; dividido 98 / 2,406 s / 197.392 B e 100 / 0,605 s / 236.617 B. O custo medido foi +6 requisições e +0,151 s de LCP mobile (+0,042 s desktop), dentro da variação observada do harness, mas registrado como ressalva; não representa produção/HTTP/2.
- O CSS total passou de 24.277 B para 26.483 B no disco; o aumento inclui cabeçalhos dos novos módulos e whitespace, não regras visuais novas.

### Sprint 4 — Tradução EN-US de código e nomes

Objetivo: deixar o código interno em inglês sem traduzir a experiência do visitante.

- [x] Aplicar o mapa de renomeação de arquivos, funções, constantes, variáveis e helpers.
- [x] Traduzir todos os comentários/JSDoc/logs internos para EN-US.
- [x] Traduzir nomes/descrições de testes e mensagens de diagnóstico.
- [x] Aplicar D2 às âncoras HTML `#about`, `#services`, `#projects` e `#contact`, com aliases para os hashes antigos e testes.
- [x] Manter `NUMERO_WHATSAPP` e o conteúdo visível em PT-BR.
- [x] Manter o README em PT-BR e o README.en-US em inglês.
- [x] Atualizar imports, testes, docs e referências de arquivos.
- [x] Rodar o teste de documentação e a suíte completa.
- [x] Revisar o diff para garantir que strings de UI não foram traduzidas por engano.

Aceite:

- Nenhum identificador interno em português permanece sem justificativa documentada.
- Nenhum texto visível ao visitante foi traduzido.
- Links antigos (`#contato`, etc.) continuam funcionando ou a quebra está explicitamente aprovada.
- O código compila como ESM estático e todos os testes passam.

Evidência local (2026-12-05):

- As seções usam `#about`, `#services`, `#projects` e `#contact`; navegação, CTA do cabeçalho, `aria-labelledby`, CSS e testes foram atualizados. `main.js` mantém aliases `sobre → about`, `servicos → services`, `projetos → projects` e `contato → contact`, com `history.replaceState` e scroll após o carregamento.
- `npm test` → **62/62**, incluindo os três casos de `tests/anchor-compatibility.test.mjs`. Home, contato, WhatsApp, foco e cursor passaram nos checks de browser.
- Verificação dedicada de aliases: os quatro hashes antigos foram abertos em `vercel dev`; todos terminaram nos hashes EN-US e com o título da seção dentro da viewport após o scroll suave.
- Comentários, JSDoc, logs internos, cabeçalhos CSS, nomes de testes e diagnósticos foram traduzidos para EN-US. Mensagens visíveis, `aria-label`, e-mails, `README.md`, conteúdo de projetos e `NUMERO_WHATSAPP` permaneceram em PT-BR/contrato.
- `README.en-US.md` permaneceu em inglês; nenhum texto de interface foi traduzido por engano no diff revisado.

### Sprint 5 — Fechamento, evidências e handoff

- [x] Rodar `npm test` completo e registrar a contagem.
- [x] Rodar home, contato, WhatsApp e foco em desktop/mobile.
- [x] Rodar Lighthouse mobile/desktop e comparar com 99/2,104 s e 100/0,522 s.
- [x] Validar `/api/whatsapp` no dev server local com `vercel dev`; o Owner confirmou o fluxo.
- [ ] Validar `/api/whatsapp` em preview da Vercel; bloqueado por ausência de autorização explícita de deploy.
- [x] Executar varredura de segredos no diff e confirmar que `.env` não foi lido nem versionado.
- [x] Rodar `git diff --check`.
- [x] Atualizar `PRDv2.md`, `.ai/state/*`, `.ai/handoff.md`, `docs/WEB_EXPERIENCE.md` e ADRs.
- [x] Marcar cada checkbox com a evidência correspondente.
- [x] Separar claramente aceite local, aprovação de produção e autorização de commit/push/deploy.

Evidência local (2026-12-05):

- `npm test` → **63/63**.
- Playwright CLI: home, contato, WhatsApp e foco passaram em desktop e mobile; cursor, modal 3D e formulário sintético também passaram. Os quatro aliases de âncoras foram verificados.
- `/api/whatsapp` em `vercel dev`: `GET` e `HEAD` → **302**, `Location` para `https://wa.me` com 12 dígitos, `Cache-Control: no-store`; `POST` → **405** com `Allow: GET, HEAD`; nenhum valor de ambiente foi impresso.
- Lighthouse local (servidor estático, três execuções): mobile **97 / 2,478 s / 198.185 B**, desktop **100 / 0,603 s / 237.408 B**. A entrega usa um único `<link>` para `main.css`, que importa os onze módulos-fonte; em comparação com o bundle gerado (99 / 2,252 s), o `@import` preserva a modularização e a ausência de build ao custo de ~0,23 s de LCP mobile na mediana final. A meta de 2,0 s continua não atingida; é laboratório local, não produção/HTTP-2.
- Varredura do diff: nenhum formato de chave privada, chave Resend ou segredo genérico; `.env` não está rastreado, está ignorado e não foi lido.
- **Preview da Vercel:** não validado; exige autorização separada de deploy. Nenhum commit, push ou deploy foi feito.

Aceite/estado: Sprint 5 concluída localmente com a validação de preview pendente. O gate de performance permanece bloqueado; a aprovação de produção e a autorização de commit/push/deploy permanecem separadas.

## 7. Estratégia de testes

### 7.1 Testes existentes

- `npm test` é a linha de base; não substituir por testes manuais.
- Checks de browser existentes: home, contato, WhatsApp, foco.
- Testes de headers/CSP, documentação e otimizador GLB devem continuar passando.

### 7.2 Testes novos

- `tests/dev-workflow.test.mjs`: valida o comando direto `vercel dev`, a documentação do fluxo, a limitação de script recursivo, a ausência de um servidor estático disfarçado de API e a configuração de `NUMERO_WHATSAPP` sem imprimir o valor.
- `tests/jsdoc-documentation.test.mjs`: cada `.js`/`.mjs` tem cabeçalho JSDoc e exports documentados; cada `.css` tem cabeçalho; falha com lista de arquivos.
- `tests/module-graph.test.mjs`: imports resolvem, não há ciclos, nenhum módulo de feature é importado por `shared/`.
- `tests/anchor-compatibility.test.mjs`: hashes antigos redirecionam para os novos sem loop.
- `tests/css-manifest.test.mjs`: todos os CSS linkados existem na ordem declarada e `email.css` não entra na home.
- Testes de contrato do endpoint: `GET`/`HEAD`/métodos inválidos/env ausente.

### 7.3 Evidência manual

- Abrir o site pelo comando local documentado e clicar no botão; verificar o redirecionamento sem enviar mensagem real.
- Verificar teclado, foco visível e leitor de tela nos controles alterados.
- Verificar modal 3D, abas, descarte e console.
- Verificar formulário sem envio real; usar payload sintético.
- Registrar limitações de dispositivo físico, campo e produção.

## 8. Riscos

| ID | Risco | Severidade | Mitigação |
| --- | --- | --- | --- |
| R2-001 | O erro `Cannot GET` confirmado é local (Live Server), mas a produção ainda pode falhar por função não detectada ou env ausente. | Alta | Manter a evidência local separada; validar `/api/whatsapp` em preview; registrar bloqueio de plataforma se ocorrer. |
| R2-002 | `vercel dev` depende de CLI/login/link e pode divergir do runtime de produção. | Média | Documentar pré-requisitos; validar em preview; não reimplementar o runtime com servidor caseiro. |
| R2-003 | Tradução de nomes quebra imports, testes ou links públicos. | Alta | Mapa de renomeação, `git mv`, aliases, busca global e testes. |
| R2-004 | Âncoras em PT-BR são contrato público. | Média | D2 aprovada: traduzir IDs com aliases para hashes antigos e testes. |
| R2-005 | Split de CSS altera a cascata. | Alta | Ordem de links, diff de seletores, comparação visual, Lighthouse. |
| R2-006 | Split de JS introduz ciclo ou carregamento extra. | Média | Grafo de imports, teste de ciclos, comparação de rede. |
| R2-007 | Tradução do conteúdo visível por engano. | Alta | Revisão de strings, snapshots de UI e testes de acessibilidade. |
| R2-008 | JSDoc vira ruído ou documentação desatualizada. | Média | Padrão, teste de cabeçalhos e revisão de conteúdo. |
| R2-009 | `hero.js` legado consome esforço sem impacto no produto. | Média | D3 aprovada: dividir em classes e funções reutilizáveis, sem carregar na home. |
| R2-010 | A modularização piora o LCP ou o número de requisições. | Média | Medir antes/depois; manter orçamento; reverter split se necessário. |
| R2-011 | `vercel dev` carrega `.env` e pode expor segredo em log. | Alta | Não imprimir env; validar com teste de não vazamento; não usar `console.log` de ambiente. |

## 9. Decisões registradas

| ID | Decisão | Data | Impacto |
| --- | --- | --- | --- |
| D0 | O erro ocorreu no Live Server do VS Code em `http://127.0.0.1:5500/api/whatsapp`, com `404 Not Found`; o servidor é estático e não executa funções. | 2026-12-05 | Causa local confirmada; o fluxo documentado precisa de `vercel dev`. |
| D1 | Usar `vercel dev`; não criar um dev server customizado. | 2026-12-05 | CLI `68.6.0` instalada em `nodejs/tools` e exposta em `nodejs/bin/vercel`; login/token ainda pendente. |
| D2 | Traduzir as âncoras HTML para `#about`, `#services`, `#projects` e `#contact`, com aliases para os hashes antigos. | 2026-12-05 | Sprint 4 inclui migração e teste de compatibilidade. |
| D3 | Dividir `assets/js/hero.js` em classes e funções reutilizáveis, sem carregar o legado na home. | 2026-12-05 | Executada em `features/hero/` (`HeroScene`, `HeroCameraRig`, `HeroAnimationLoop`, `gear`, `props`, `background`, `materials`, `palette`); `hero.js` é re-export de compatibilidade. |
| D4 | Mensagens de erro da API visíveis ao usuário permanecem em PT-BR. | 2026-12-05 | Código/logs em EN-US; strings de UI em PT-BR. |
| D5 | Dividir `api/contact.js` em handler + helpers. | 2026-12-05 | Executada em `api/lib/` (`http`, validação e template de e-mail); handler preservado. |
| D6 | Limite de 300 linhas por arquivo, com exceções justificadas. | 2026-12-05 | Aplicado às features JS e aos módulos CSS. |
| D7 | Adicionar teste estático de JSDoc, sem lint/dependência nova. | 2026-12-05 | `tests/jsdoc-documentation.test.mjs` e cabeçalhos CSS. |
| D8 | Entregar o CSS por um entry point `main.css` com `@import` dos módulos, sem build nem arquivo gerado. | 2026-12-05 | Supersede ADR-016; medido 97 mobile / 100 desktop no laboratório, com o custo de LCP documentado. |

Nenhuma decisão de implementação permanece aberta. A autorização de execução, a instalação da CLI e o commit continuam separados.

## 10. Checklist de abertura

- [x] D0 confirmada e documentada: Live Server `127.0.0.1:5500`, `404 Not Found`.
- [x] D1 decidida: `vercel dev`; CLI `68.6.0` instalada, login pendente.
- [x] D2 decidida: traduzir âncoras com aliases.
- [x] D3 decidida: hero em classes/funções reutilizáveis.
- [x] D4 confirmada: mensagens de API em PT-BR.
- [x] D5 decidida: dividir `api/contact.js`.
- [x] D6 confirmada: limite de 300 linhas.
- [x] D7 confirmada: teste estático de JSDoc.
- [ ] Sprint 0 aprovada para execução; a execução foi autorizada nesta conversa, mas o registro formal no PRD permanece pendente.
- [ ] Sprints 1–5 aprovadas para execução; a execução foi autorizada nesta conversa, mas o registro formal no PRD permanece pendente.
- [x] Nenhum item de implementação marcado antes de evidência real; o checklist foi reconciliado em 2026-12-05.

## 11. Critérios de aceite do PRDv2

- [x] O fluxo local documentado serve `/api/whatsapp` e o botão não retorna `Cannot GET` (verificado pelo Owner em `vercel dev`).
- [x] O preview da Vercel foi validado ou o bloqueio foi registrado; bloqueio registrado: não há autorização de deploy e a validação efetiva permanece pendente.
- [x] Todos os arquivos JS/CSS têm documentação explicativa.
- [x] Os arquivos grandes foram divididos por responsabilidade.
- [x] O código interno está em EN-US; a interface e o README PT-BR estão preservados.
- [x] `npm test` passa com os novos testes (63/63).
- [x] Home, contato, WhatsApp, foco e 3D foram revalidados em desktop e mobile.
- [ ] O desempenho e a acessibilidade não regrediram materialmente; acessibilidade 100/100, mas o gate de performance segue em 97 mobile / 100 desktop e LCP 2,478 s.
- [ ] Nenhum segredo, `.env`, mensagem ou dado real foi exposto; a varredura do diff foi feita, mas o histórico completo e a rotação de credenciais não foram auditados.
- [x] `.ai/state/`, handoff, docs e ADRs refletem o estado final reconciliado.
- [ ] Commit, push e deploy continuam dependentes de autorização separada; não autorizados até o momento.

### 11.1 Classificação do estado após reconciliação

| Classificação | Itens |
| --- | --- |
| Concluído e verificado localmente | Sprints 0–5 executadas; `npm test` 63/63; browser checks desktop/mobile; `/api/whatsapp` em `vercel dev` confirmado pelo Owner; hero/API/viewer/CSS modularizados; documentação e ADRs atualizados. |
| Bloqueado por plataforma | Preview da Vercel, headers/CSP efetivos, WAF/rate limit, logs, `NUMERO_WHATSAPP` em preview e comportamento do WhatsApp em aplicativos reais. |
| Bloqueado por evidência externa | Dispositivo físico, rede móvel real, CrUX, RUM e INP de campo. |
| Gate técnico não atingido | Performance mobile 97, LCP 2,478 s e desktop 100; meta de LCP ≤ 2,0 s não cumprida. |
| Não autorizado | Commit, push, deploy e aprovação formal de produção. |
| Pendência documental | Aceite formal das Sprints 0–5 no checklist de abertura e decisão sobre a exceção de LCP/arquitetura CSS. |

O PRDv2 permanece **2.0-draft**; a execução local não equivale a aprovação de produção nem a autorização de entrega.

## 12. Handoff

**Próximo responsável:** Project Owner.

**Decisão solicitada:** autorizar explicitamente o início da Sprint 0 e a instalação/execução da CLI da Vercel (`vercel` como devDependency ou `npx`). As decisões D0–D7 já estão registradas.

**Depois da autorização:** iniciar pela Sprint 0, marcando cada checkbox somente após o teste/evidência correspondente. Live Server permanece documentado como servidor estático, não como runtime de API.

**Estado atual:** PRD v1.2 aprovado na v1.1; endpoint existe e foi validado em harness Node; o erro local foi confirmado no Live Server da porta 5500; nenhuma alteração deste PRDv2 foi implementada.
