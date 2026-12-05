# Web Experience — Portfólio Engendrar

> Versão: 1.0
> Data: 2026-12-05
> Status: documentação local; arquivo preparado no índice (`git add`) sob a exceção aprovada em `docs/`. Produção não foi publicada; commit e push não foram executados.
> Escopo: cursor convencional, contato por WhatsApp, desempenho, segurança, acessibilidade e prontidão de entrega do site institucional.
> Fontes de evidência: `docs/SPRINT1_BASELINE.md`, `docs/SPRINT4_MEASUREMENT.md`, `docs/QA_SECURITY_REPORT_SPRINT4.md`, `docs/GOVERNANCE_REPORT_SPRINT4.md`, `PRD.md` e os testes em `tests/`.

## PT-BR

### 1. Contexto e objetivo

O Portfólio Engendrar é um site institucional de uma página, escrito em HTML, CSS e JavaScript ESM, com uma função serverless na Vercel para o formulário de contato por e-mail. O site apresenta serviços e projetos de engenharia mecânica e recebe contatos comerciais.

Esta entrega consolidou quatro mudanças delimitadas: remoção do cursor customizado em forma de engrenagem e restauração do cursor nativo; inclusão de um caminho de contato por WhatsApp com botão flutuante e endpoint server-side; revisão de desempenho baseada em medições locais; e revisão de segurança, acessibilidade e documentação. O escopo não incluiu reescrever o site em outro framework, criar banco de dados, integrar a API do WhatsApp, adicionar analytics, publicar em produção ou alterar o LF Engineering Framework externo.

### 2. O que foi implementado

- **Cursor:** o script e os estilos do cursor customizado foram removidos. O ponteiro nativo do sistema voltou a ser usado. Links e botões habilitados mantêm `pointer`; campos editáveis mantêm `text`; controles nativamente desabilitados ou com `aria-disabled="true"` usam `not-allowed`; o botão de envio em andamento mantém `progress`. O emblema 3D opcional foi preservado em `features/hero/` e não é carregado na home.
- **WhatsApp:** existe um único botão flutuante fixo no canto inferior direito, com ícone do WhatsApp e texto `WhatsApp`, sempre visível durante o scroll. Ele usa `aria-label="Conversar pelo WhatsApp"`, abre na mesma aba e não lê nem inclui dados do formulário. O CTA do cabeçalho continua apontando para `#contact`.
- **Desempenho:** o PNG de 1.993.687 B do hero foi substituído por um WebP de 66.332 B, com fallback PNG otimizado; foi incluído preload tipado com `fetchpriority="high"`; a seção `#projects` deixou de usar `content-visibility: auto` para preservar a geometria da âncora de contato; os viewers 3D passaram a acompanhar mudanças de `prefers-reduced-motion`; o carregamento 3D permanece lazy, com concorrência 2 na grade, DPR limitado, pausa fora da viewport e `dispose()` no fechamento.
- **Segurança:** o handler de contato valida método, tamanho, JSON, campos, controles e escape HTML; usa honeypot; não registra corpo de resposta do provedor nem detalhes de exceções inesperadas. Nenhum segredo foi movido para o cliente.
- **Acessibilidade:** o indicador de foco do CTA e dos campos passou a usar contorno sólido `#111` com contraste ≥ 7,25:1; o texto do rodapé e o nome acessível da marca foram corrigidos após auditoria Lighthouse (96 → 100). Detalhes em `docs/ACCESSIBILITY_AUDIT_SPRINT5.md`.
- **Documentação e testes:** `npm test` foi ampliado com testes do handler, smoke HTTP/HTML, verificações estáticas, teste de documentação e testes do otimizador GLB; a regressão de browser permanece executável separadamente via Playwright CLI.

### 3. WhatsApp: endpoint, número e comportamento

- Endpoint interno: `/api/whatsapp` (função server-side) lê `NUMERO_WHATSAPP` do ambiente, remove caracteres não numéricos e responde com um redirecionamento 302 para `https://wa.me/<numero>?text=<mensagem>`.
- Número: fornecido por `NUMERO_WHATSAPP`; não é embutido no HTML. A variável foi adicionada ao `.env` local pelo responsável; o valor não foi lido nesta documentação.
- Mensagem decodificada: `Olá, gostaria de solicitar um orçamento!`.
- Comportamento: botão fixo no canto inferior direito, sempre visível em desktop e mobile; navegação na mesma aba; o site não envia mensagem, não chama a API do WhatsApp e não inclui valores digitados no formulário.
- Rastreamento: nenhum clique é registrado e nenhum dado é transmitido ao site por esse botão.
- Limitação: a variável precisa existir no ambiente da Vercel para o endpoint funcionar; a disponibilidade do serviço e o comportamento em aplicativos reais não foram testados externamente. A validação cobre formato, codificação, posição fixa, endpoint e comportamento local do link.

### 4. Desempenho: método, resultados e limites

**Ambiente.** Homepage servida localmente por `python3 -m http.server 4317 --bind 127.0.0.1`; Lighthouse 13.6.0; Chrome 156.0.8078.48 headless; cinco execuções por perfil para mobile (configuração padrão) e desktop (`--preset=desktop`), categoria performance. A árvore tinha alterações não commitadas das sprints anteriores; antes e depois isolam o conjunto de mudanças da Sprint 4. Os relatórios brutos estão em arquivos locais ignorados pelo Git (`docs/sprint4-lighthouse-*.tar.gz`). Não houve medição de produção, CrUX, RUM ou dispositivo físico.

**Antes e depois na homepage.**

| Perfil | Score antes | Score depois | LCP mediano antes | LCP mediano depois | Transferência antes | Transferência depois |
|---|---:|---:|---:|---:|---:|---:|
| Mobile | 75 | 97 | 12,00 s | 2,551 s | 2.150.253 B | 223.916 B |
| Desktop | 90 | 100 | 2,12 s | 0,523 s | 2.150.571 B | 223.597 B |

CLS, TBT e TTFB medianos ficaram em 0, 0 ms e 0 ms nos dois perfis, com arredondamento da ferramenta. A execução de confirmação na árvore da Fase 2, posterior à atualização limitada do lockfile, registrou 98 / 2,252 s no mobile e 100 / 0,523 s no desktop, com ~223,9 KB de transferência. Ela confirma o estado daquela série, mas não substitui a série de cinco execuções nem a entrada modular atual.

**Fase 2 — imagem responsiva (2026-12-05).** Experimento pareado com cinco execuções mobile por variante, servido em cópia isolada: controle 2,253 s / 226.042 B; variante com WebP de 960 px (`hero-mobile.webp`, 27.108 B) 2,103 s / 187.590 B. A variante foi aplicada com preloads por `media` e `image-set` no breakpoint de 640 px; a série final de cinco execuções registrou 99 / 2,104 s / 187.709 B no mobile e 100 / 0,522 s / 226.940 B no desktop. Ganho local de ~0,15 s e ~38 KB no mobile, ainda 0,104 s acima da meta de 2,0 s. Um AVIF de 960 px gerado localmente ficou em 27 KB, sem ganho sobre o WebP, e não foi adotado. A variante reduz a resolução entregue em telas estreitas; não foi validada em dispositivo físico nem em produção.

**Sprint 5 — fechamento local (2026-12-05).** Três execuções com o servidor estático após a entrada modular: mobile 97 / 2,478 s / 198.185 B e desktop 100 / 0,603 s / 237.408 B. O entry point `main.css` importa os onze módulos, preservando a modularização e a ausência de build; o bundle gerado medido anteriormente foi 99 / 2,252 s, então o `@import` custa aproximadamente 0,23 s de LCP mobile na mediana final. A meta de 2,0 s continua não atingida; são dados de laboratório, não de produção.

**Elemento LCP.** `div.hero-bg`, com a imagem `hero-desktop.webp` no desktop e `hero-mobile.webp` no mobile. O insight de descoberta marcou o recurso como descobrível no documento, com `fetchpriority=high`, `media` por breakpoint e sem `loading="lazy"`. O WebP desktop tem 1536×1024 e 66.332 B; o mobile tem 960×640 e 27.108 B; o fallback PNG otimizado tem 1536×1024 e 347.170 B e só é usado quando o navegador não aceita WebP/`image-set`.

**Inventário do carregamento inicial.**

| Recurso | Evidência |
|---|---|
| Documento | `index.html`, 17.415 B no disco após a Sprint 3. |
| Hero | WebP desktop de 66.332 B e WebP mobile de 27.108 B; fallback PNG otimizado de 347.170 B. |
| Favicon / imagem social | `engendrar.png`, 54.574 B no disco e 54.758 B de transferência. |
| CSS | 508 B no entry point `main.css`, que importa onze módulos em `layout/` e `components/`; sem build, bundler ou minificação. |
| JavaScript local inicial (baseline pré-Sprint 2) | 28.533 B em oito módulos: `main.js`, `projects.js`, `form.js`, `scroll-reveal.js`, `utils/dom.js`, `utils/mask.js`, `utils/validate.js` e `utils/disposable-domains.js`. |
| JavaScript local inicial (após Sprint 2) | 32.428 B em 14 módulos estáticos em `features/` e `shared/`; o viewer 3D continua em import dinâmico. |
| Dados | `assets/data/projects.json`, 7.610 B, buscado após a inicialização. |
| Fontes | Nenhum `@font-face` e nenhuma requisição de fonte; pilha do sistema (`Helvetica Neue`, Arial) e fallback monoespaçado. |
| Terceiro no carregamento inicial | GSAP 3.13.0 via `esm.run` → `cdn.jsdelivr.net`, 25.895 B, importado após `load`; com `prefers-reduced-motion: reduce` o import não ocorre. |
| Three.js e modelos | Import map fixa `three@0.165.0` em unpkg; `GLTFLoader`, `OrbitControls` e `DRACOLoader` são importados dinamicamente apenas ao abrir um viewer; o decoder Draco vem de `gstatic.com`. Nada disso aparece no carregamento inicial da home. Os seis GLB somam 49.946.776 B (~47,6 MiB) e carregam por interseção. |
| Imagens de projetos | Vinte JPEGs, ~4,26 MB, usados apenas na galeria do modal; permanecem `loading="lazy"`. |
| Analytics | Nenhum. |

**Sprint 3 — divisão do CSS (2026-12-05).** A home passou de cinco para onze folhas de estilo, na ordem `base`, `theme`, `hero`, `layout/header`, `layout/sections`, `layout/footer`, `components/actions`, `components/services`, `components/projects`, `components/modal` e `components/forms`. Em comparação pareada no mesmo servidor estático local e três execuções por perfil, a versão monolítica reconstruída marcou 98 / 2,255 s / 194.328 B no mobile e 100 / 0,563 s / 233.553 B no desktop; a versão dividida marcou 98 / 2,406 s / 197.392 B e 100 / 0,605 s / 236.617 B. O custo observado foi de +6 requisições, +0,151 s de LCP mobile e +0,042 s no desktop; não houve regressão visual ou de foco nos checks. O servidor local usa HTTP/1.1 e não representa a multiplexação da Vercel, portanto isso é laboratório, não produção.

**Orçamento do PRD.**

| Item | Meta | Resultado local |
|---|---:|---|
| Transferência inicial mobile | ≤ 1000 KiB | ~197,8 KB — atendido |
| JavaScript inicial | ≤ 170 KiB | 28,5 KB local + 25,9 KB de GSAP após load = 54,4 KB — atendido |
| CSS inicial | ≤ 50 KiB | ~26,4 KB nos módulos e entry point — atendido |
| Fontes iniciais | ≤ 100 KiB | 0 — atendido |
| Imagem hero | ≤ 150 KiB | 27,1 KB mobile / 66,3 KB desktop — atendido |
| Lighthouse Performance | mediana ≥ 91 | 97 mobile / 100 desktop — atendido |
| LCP laboratorial mobile | ≤ 2,0 s | 2,478 s — meta não atingida; exceção temporária aprovada em 2026-12-05, condicionada a testes |
| CLS | ≤ 0,05 | 0 — atendido |
| TBT | ≤ 150 ms | 0 ms — atendido |

O LCP mobile permanece 0,104 s acima da meta de 2,0 s. O Project Owner aprovou uma **exceção temporária** em 2026-12-05, condicionada aos testes que ele realizará; a meta não foi declarada atingida. Não há dados de campo ou medição em dispositivo físico. INP de campo não foi medido; TBT é um diagnóstico de laboratório e não substitui INP.

### 5. Segurança e privacidade

- **Dependências:** o projeto não tem dependências de runtime no `package.json`; a única dependência declarada é a CLI de desenvolvimento `@gltf-transform/cli`, atualizada para `^4.5.1` em 2026-12-05. `npm audit --json --ignore-scripts` após a atualização retorna 4 pacotes de desenvolvimento moderados (`@donmccurdy/caporal`, `@gltf-transform/cli`, `glob`, `minimatch`), 0 altos e 0 críticos. A explorabilidade na aplicação não foi demonstrada. A CLI 4.5.1 produziu um GLB Draco sintético válido; a compatibilidade com os GLB reais do projeto não foi revalidada nesta etapa. Ver `docs/DEPENDENCY_TRIAGE_SPRINT5.md`.
- **Formulário:** `api/contact.js` aceita apenas `POST`; limita o stream local e o `Content-Length` declarado a 16 KiB; verifica o tamanho da representação serializada de corpo pré-parseado; retorna 400 para JSON inválido ou corpo não-objeto, 413 para corpo excessivo e 500 sem detalhes para erro inesperado; valida empresa, telefone, e-mail e mensagem; rejeita caracteres de controle no nome; valida comprimento antes do escape HTML; usa honeypot e provedor simulado nos testes. Limite antes do parser da Vercel, rate limiting compartilhado, WAF, tipos reais de erro do runtime e logging de produção permanecem não verificados.
- **Segredos:** `RESEND_API_KEY` e `EMAIL` são lidos apenas de `process.env` no handler server-side; não há referência a esses valores no frontend. `.env` está ignorado e não rastreado e não foi lido. Uma varredura limitada de fontes, testes, relatórios locais e linhas adicionadas do diff não encontrou valores de segredo; os únicos casamentos foram uma referência ao nome da variável e uma chave sintética de teste. Isso não é uma auditoria completa de segredos; histórico Git, `NOTES.md` e `.vscode/settings.json` não foram inspecionados.
- **Cabeçalhos e configuração:** `vercel.json` declara `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` restritiva, HSTS e uma CSP em modo `Report-Only` compatível com o import map inline (hash), unpkg, esm.run/jsdelivr, gstatic e WebAssembly. Um harness local que aplica os headers do arquivo não registrou violações no carregamento inicial nem ao abrir um viewer 3D; `connect-src blob:` foi necessário para o Draco. A CSP não está aplicada em modo bloqueante e os cabeçalhos efetivamente servidos pela Vercel ainda precisam de validação em preview; rate limiting/WAF/logs permanecem não verificados.
- **Links externos:** o WhatsApp abre na mesma aba e não recebe dados do formulário; o LinkedIn usa `target="_blank"` com `rel="noopener noreferrer"`. Não há analytics, rastreadores ou coleta de dados para o CTA de WhatsApp.
- **Ferramenta local:** `scripts/optimize-glb.js` usa `execFileSync` com caminhos passados como argumentos, valida nomes de arquivo e retorna código 1 após falha por arquivo; testes cobrem sucesso, restauração e exit code. Ainda deve ser usado apenas com arquivos de origem confiável.

### 6. Acessibilidade e responsividade

- **Teclado e foco:** o botão flutuante de WhatsApp tem nome acessível único, é alcançável por Tab após o rodapé, ativa com Enter e mostra contorno de 2 px e mudança de fundo no foco. O skip link, a navegação por âncoras, o formulário e o fechamento do modal por Escape foram exercitados em browser.
- **Alvo de toque:** o botão flutuante tem 56 px de altura, posição fixa no canto inferior direito e permanece dentro da viewport nas larguras 320, 360, 390 e 1440 CSS px; a ativação por toque foi interceptada no teste.
- **Contraste de texto:** corpo `#111111` sobre `#f3efe9` = 16,49:1; texto do CTA `#171717` sobre `#cdb38a` = 8,89:1 e sobre `#b99c73` = 6,89:1; texto do hero `#f4f4f2` sobre `#11161b` = 16,52:1; texto secundário do hero `#d3cdc2` sobre `#11161b` = 11,50:1; rodapé `#46423c` sobre `#f0ebe4` = 8,41:1. Os valores são calculados a partir dos tokens, não medidos por ferramenta de auditoria.
- **Foco:** o contorno do `.btn-primary` passou a `2px solid #111111` e o dos campos a `2px solid #111111` com `outline-offset: 2px`. Contraste medido: 16,95:1 contra a seção, 7,25:1 contra o botão no pior caso e 18,88:1 contra o fundo do campo. `tests/focus-contrast-browser-check.js` passou em desktop e mobile emulado.
- **Auditoria automatizada:** Lighthouse accessibility passou de 96 para 100 nos dois perfis após corrigir o contraste do rodapé e o nome acessível da marca. Isso cobre as auditorias automatizadas disponíveis; não é certificação WCAG integral.
- **Movimento reduzido:** com `prefers-reduced-motion: reduce`, o reveal por GSAP não é importado, o `autoRotate` dos viewers é desativado e mudanças dinâmicas de preferência são ouvidas; o scroll suave passa a `auto`.
- **Responsividade:** desktop 1440×960, mobile 390×844, 360×732 e largura estreita 320 px foram verificados; não houve overflow horizontal nem alvo fora da viewport. Isso não substitui teste em dispositivo físico.

### 7. Comandos registrados

Os comandos abaixo foram executados no ambiente local durante a entrega; não enviam e-mail, mensagem ou dados a serviços externos.

```bash
# Fluxo local com API (Vercel CLI autenticada)
vercel dev --listen 127.0.0.1:4317 --yes

# Servidor apenas estático: não executa /api/whatsapp
python3 -m http.server 4317 --bind 127.0.0.1

# Suíte Node (smoke, estático e handler com provedor simulado)
npm test

# Lighthouse de confirmação (uma execução por perfil)
lighthouse http://127.0.0.1:4317/ --only-categories=performance \
  --chrome-flags="--headless=new --no-sandbox" \
  --output=json --output-path="$TMPDIR/engendrar-lh-confirm/mobile.json"
lighthouse http://127.0.0.1:4317/ --preset=desktop --only-categories=performance \
  --chrome-flags="--headless=new --no-sandbox" \
  --output=json --output-path="$TMPDIR/engendrar-lh-confirm/desktop.json"

# Regressão de browser (Playwright CLI já disponível)
playwright-cli -s=home-desktop open 'about:blank#http://127.0.0.1:4317/'
playwright-cli -s=home-desktop run-code --filename "$PWD/tests/home-browser-regression.js"
playwright-cli -s=home-desktop close
playwright-cli -s=home-mobile open 'about:blank#http://127.0.0.1:4317/' --mobile
playwright-cli -s=home-mobile run-code --filename "$PWD/tests/home-browser-regression.js"
playwright-cli -s=home-mobile close

playwright-cli -s=contact-navigation-desktop open http://127.0.0.1:4317/
playwright-cli -s=contact-navigation-desktop run-code --filename "$PWD/tests/contact-navigation-browser-check.js"
playwright-cli -s=contact-navigation-desktop close
playwright-cli -s=contact-navigation-mobile open http://127.0.0.1:4317/ --mobile
playwright-cli -s=contact-navigation-mobile run-code --filename "$PWD/tests/contact-navigation-browser-check.js"
playwright-cli -s=contact-navigation-mobile close

playwright-cli -s=whatsapp-desktop open http://127.0.0.1:4317/
playwright-cli -s=whatsapp-desktop run-code --filename "$PWD/tests/whatsapp-browser-check.js"
playwright-cli -s=whatsapp-desktop close
playwright-cli -s=whatsapp-mobile open http://127.0.0.1:4317/ --mobile
playwright-cli -s=whatsapp-mobile run-code --filename "$PWD/tests/whatsapp-browser-check.js"
playwright-cli -s=whatsapp-mobile close

playwright-cli -s=focus-desktop open http://127.0.0.1:4317/
playwright-cli -s=focus-desktop run-code --filename "$PWD/tests/focus-contrast-browser-check.js"
playwright-cli -s=focus-desktop close
playwright-cli -s=focus-mobile open http://127.0.0.1:4317/ --mobile
playwright-cli -s=focus-mobile run-code --filename "$PWD/tests/focus-contrast-browser-check.js"
playwright-cli -s=focus-mobile close

# Dependências e integridade do diff
npm audit --json --ignore-scripts
git diff --check
```

### 8. Resultados verificados

- `npm test`: 63/63 testes passaram na árvore atual, incluindo documentação, endpoint de WhatsApp, otimizador GLB, cabeçalhos de segurança, manifesto CSS e compatibilidade de âncoras.
- Regressão da home: passou em desktop 1280×720 e mobile emulado 360×732; imagem crítica WebP com HTTP 200 e uma única entrada; seis cards; formulário e link de contato presentes; navegação a Sobre; sem erro de console, `pageerror`, overflow ou requisição proibida.
- Navegação até Contato: passou nos dois perfis para o link da navegação, o CTA do cabeçalho e o acesso direto `/#contact`; o título de contato ficou dentro da viewport. Os hashes antigos (`/#contato` etc.) são redirecionados para as âncoras EN-US.
- WhatsApp: passou nos dois perfis; nome acessível único, mesma aba, posição `fixed`, foco visível, ativação por teclado e toque interceptada, permanência local e zero requisições a `wa.me`, `/api/whatsapp` ou `/api/contact`.
- Foco: `tests/focus-contrast-browser-check.js` passou nos dois perfis; contorno de 2 px sólido e contraste ≥ 7,25:1 no CTA e 18,88:1 no campo.
- Acessibilidade: Lighthouse 100/100 mobile e desktop; `color-contrast` do rodapé e `label-content-name-mismatch` da marca corrigidos.
- Performance Lighthouse: série final de cinco execuções da Fase 2 e confirmação registradas na seção 4; LCP mobile de 2,104 s nessa série e 2,478 s na entrada modular atual, com exceção temporária aprovada em 2026-12-05 e condicionada a testes.

### 9. Limitações e pendências

1. **LCP mobile:** a mediana local atual é 2,478 s na entrada modular (a referência da Fase 2 foi 2,104 s), acima da meta de 2,0 s. O Project Owner aprovou uma exceção temporária em 2026-12-05, condicionada aos testes que ele realizará e à reavaliação; a meta não foi declarada atingida. Produção e dados de campo não foram medidos.
2. **WhatsApp:** `NUMERO_WHATSAPP` foi adicionada ao `.env` local pelo responsável; o valor não foi lido. A variável precisa ser configurada na Vercel e o endpoint `/api/whatsapp` validado em preview; a disponibilidade do serviço e o comportamento em aplicativos reais não foram testados externamente. Nenhuma mensagem foi enviada.
3. **Vercel:** os cabeçalhos foram declarados em `vercel.json`, incluindo CSP em `Report-Only`; a resposta efetiva, a promoção da CSP para bloqueante, WAF, rate limit, limites antes do parser e logs de produção não foram verificados.
4. **Segredos e dependências:** a varredura de segredos foi limitada e não cobriu histórico Git; não houve rotação de credenciais. A CLI 4.5.1 foi aplicada; restam 4 advisories de desenvolvimento moderados, sem explorabilidade demonstrada.
5. **Dispositivos e campo:** não há teste em aparelho físico, CrUX, RUM ou INP de campo; os resultados são de laboratório local.
6. **Acessibilidade:** a auditoria automatizada está em 100, mas forced-colors/high-contrast, zoom 200%/400%, reflow a 320 px e leitores de tela ainda precisam de verificação manual; não é certificação WCAG do site inteiro.
7. **Entrega:** não houve deploy, commit ou push. O versionamento foi aprovado apenas para este arquivo; os demais documentos em `docs/` continuam ignorados pelo Git.

### 10. Manutenção

- Ao alterar número, mensagem ou comportamento do WhatsApp, atualize este documento, o CTA e os testes; não adicione dados do formulário à URL nem rastreamento.
- Ao alterar o hero, preserve o fallback PNG e o preload tipado; meça novamente cinco execuções por perfil antes de declarar ganho.
- Ao alterar CSS de foco, use um indicador com contraste verificável e repita a checagem de teclado em browser.
- Mantenha `RESEND_API_KEY` e `EMAIL` apenas no ambiente server-side; nunca os inclua em documentação, testes, logs ou no repositório.
- Se forem adicionados cabeçalhos de segurança, teste o import map inline, unpkg, esm.run/jsdelivr e gstatic antes de aplicar CSP/HSTS.
- Rode `npm test` e os checks de browser documentados após qualquer mudança; eles não substituem teste em dispositivo físico nem dados de campo.

## EN-US

### 1. Context and objective

Portfólio Engendrar is a one-page institutional website written in HTML, CSS and ESM JavaScript, with a Vercel serverless function for the email contact form. It presents mechanical engineering services and projects and receives business enquiries.

This delivery consolidated four bounded changes: removal of the custom gear cursor and restoration of the native cursor; addition of a WhatsApp contact path with a floating button and a server-side endpoint; an evidence-based performance review; and a security, accessibility and documentation review. The scope did not include rewriting the site in another framework, creating a database, integrating the WhatsApp API, adding analytics, publishing to production or changing the external LF Engineering Framework.

### 2. What was implemented

- **Cursor:** the custom cursor script and styles were removed. The native system pointer is used again. Enabled links and buttons keep `pointer`; editable fields keep `text`; natively disabled or `aria-disabled="true"` controls use `not-allowed`; the submit button keeps `progress` while sending. The optional 3D emblem is preserved in `features/hero/` and is not loaded on the home page.
- **WhatsApp:** there is a single fixed floating button in the bottom-right corner, with the WhatsApp icon and the visible text `WhatsApp`, always visible while scrolling. It uses `aria-label="Conversar pelo WhatsApp"`, opens in the same tab and does not read or include form data. The header CTA still points to `#contact`.
- **Performance:** the 1,993,687-byte hero PNG was replaced by a 66,332-byte WebP, with an optimized PNG fallback; a typed preload with `fetchpriority="high"` was added; `#projects` no longer uses `content-visibility: auto`, preserving the contact anchor geometry; 3D viewers now follow `prefers-reduced-motion` changes; 3D loading remains lazy, with concurrency 2 in the grid, capped DPR, offscreen pause and `dispose()` on close.
- **Security:** the contact handler validates method, size, JSON, fields, control characters and HTML escaping; it uses a honeypot and does not log the provider response body or unexpected exception details. No secret was moved to the client.
- **Accessibility:** the CTA and field focus indicators now use a solid `#111` outline with contrast ≥ 7.25:1; footer text and the brand accessible name were corrected after a Lighthouse audit (96 → 100). See `docs/ACCESSIBILITY_AUDIT_SPRINT5.md`.
- **Documentation and tests:** `npm test` was extended with handler tests, HTTP/HTML smoke checks, static checks, a documentation test and GLB optimizer tests; the browser regression remains separately executable through the Playwright CLI.

### 3. WhatsApp: endpoint, number and behaviour

- Internal endpoint: `/api/whatsapp` (server-side function) reads `NUMERO_WHATSAPP` from the environment, strips non-digits and returns a 302 redirect to `https://wa.me/<number>?text=<message>`.
- Number: supplied by `NUMERO_WHATSAPP`; it is not embedded in the HTML. The variable was added to the local `.env` by the owner; its value was not read in this documentation.
- Decoded message: `Olá, gostaria de solicitar um orçamento!`.
- Behaviour: fixed button in the bottom-right corner, always visible on desktop and mobile; same-tab navigation; the site does not send a message, does not call the WhatsApp API and does not include form values.
- Tracking: no click is recorded and no data is sent to the site by this button.
- Limitation: the variable must exist in the Vercel environment for the endpoint to work; service availability and behaviour in real apps were not tested externally. Validation covers format, encoding, fixed position, endpoint and local link behaviour.

### 4. Performance: method, results and limits

**Environment.** Home page served locally by `python3 -m http.server 4317 --bind 127.0.0.1`; Lighthouse 13.6.0; Chrome 156.0.8078.48 headless; five runs per profile for mobile (default configuration) and desktop (`--preset=desktop`), performance category. The tree contained uncommitted changes from earlier sprints; before and after isolate the Sprint 4 change set. Raw reports are local files ignored by Git (`docs/sprint4-lighthouse-*.tar.gz`). No production, CrUX, RUM or physical-device measurement was performed.

**Before and after on the home page.**

| Profile | Score before | Score after | Median LCP before | Median LCP after | Transfer before | Transfer after |
|---|---:|---:|---:|---:|---:|---:|
| Mobile | 75 | 97 | 12.00 s | 2.551 s | 2,150,253 B | 223,916 B |
| Desktop | 90 | 100 | 2.12 s | 0.523 s | 2,150,571 B | 223,597 B |

Median CLS, TBT and TTFB were 0, 0 ms and 0 ms on both profiles, subject to tool rounding. The confirmation run on the Phase 2 tree, after the limited lockfile update, recorded 98 / 2.252 s on mobile and 100 / 0.523 s on desktop, with ~223.9 KB transferred. It confirms that series but does not replace the five-run series or the current modular entry. After the Phase 1 accessibility fixes, a new run recorded 98 / 2.253 s and 100 / 0.523 s, with no material regression.

**Phase 2 — responsive image (2026-12-05).** Paired experiment with five mobile runs per variant, served from an isolated copy: control 2.253 s / 226,042 B; variant with a 960 px WebP (`hero-mobile.webp`, 27,108 B) 2.103 s / 187,590 B. The variant was applied with `media` preloads and `image-set` at the 640 px breakpoint; the final five-run series recorded 99 / 2.104 s / 187,709 B on mobile and 100 / 0.522 s / 226,940 B on desktop. Local gain of ~0.15 s and ~38 KB on mobile, still 0.104 s above the 2.0 s target. A locally generated 960 px AVIF was 27 KB, with no gain over WebP, and was not adopted. The variant lowers the delivered resolution on narrow screens; it was not validated on a physical device or in production.

**Sprint 5 — local closing (2026-12-05).** Three runs with the static server after the modular entry point: mobile 97 / 2.478 s / 198,185 B and desktop 100 / 0.603 s / 237,408 B. The `main.css` entry imports the eleven modules, preserving modularity and no build; the generated bundle previously measured 99 / 2.252 s, so `@import` costs approximately 0.23 s of mobile LCP in the final median. The 2.0 s target remains unmet; these are lab data, not production.

**LCP element.** `div.hero-bg`, using `hero-desktop.webp` on desktop and `hero-mobile.webp` on mobile. The discovery insight marked the resource as discoverable in the document, with `fetchpriority=high`, breakpoint `media` and no `loading="lazy"`. The desktop WebP is 1536×1024 and 66,332 B; the mobile one is 960×640 and 27,108 B; the optimized PNG fallback is 1536×1024 and 347,170 B and is only used when the browser does not accept WebP/`image-set`.

**Initial-load inventory.**

| Resource | Evidence |
|---|---|
| Document | `index.html`, 17,415 B on disk after Sprint 3. |
| Hero | Desktop WebP 66,332 B and mobile WebP 27,108 B; optimized local PNG fallback 347,170 B. |
| Favicon / social image | `engendrar.png`, 54,574 B on disk and 54,758 B transferred. |
| CSS | 508 B at the `main.css` entry point, importing eleven modules under `layout/` and `components/`; no build, bundler or minification. |
| Initial local JavaScript (pre-Sprint 2 baseline) | 28,533 B across eight modules: `main.js`, `projects.js`, `form.js`, `scroll-reveal.js`, `utils/dom.js`, `utils/mask.js`, `utils/validate.js` and `utils/disposable-domains.js`. |
| Initial local JavaScript (after Sprint 2) | 32,428 B across 14 static modules in `features/` and `shared/`; the 3D viewer remains dynamically imported. |
| Data | `assets/data/projects.json`, 7,610 B, fetched after initialisation. |
| Fonts | No `@font-face` and no font request; system stack (`Helvetica Neue`, Arial) and monospace fallback. |
| Initial third party | GSAP 3.13.0 via `esm.run` → `cdn.jsdelivr.net`, 25,895 B, imported after `load`; with `prefers-reduced-motion: reduce` the import does not occur. |
| Three.js and models | Import map pins `three@0.165.0` on unpkg; `GLTFLoader`, `OrbitControls` and `DRACOLoader` are dynamically imported only when a viewer opens; the Draco decoder comes from `gstatic.com`. None of this appears in the initial home load. The six GLBs total 49,946,776 B (~47.6 MiB) and load by intersection. |
| Project images | Twenty JPEGs, ~4.26 MB, used only in the modal gallery; they remain `loading="lazy"`. |
| Analytics | None. |

**Sprint 3 — CSS split (2026-12-05).** The home moved from five to eleven stylesheets, ordered as `base`, `theme`, `hero`, `layout/header`, `layout/sections`, `layout/footer`, `components/actions`, `components/services`, `components/projects`, `components/modal` and `components/forms`. In a paired comparison on the same local static server with three runs per profile, the reconstructed monolithic version scored 98 / 2.255 s / 194,328 B on mobile and 100 / 0.563 s / 233,553 B on desktop; the split version scored 98 / 2.406 s / 197,392 B and 100 / 0.605 s / 236,617 B. The observed cost was +6 requests, +0.151 s mobile LCP and +0.042 s desktop; there was no visual or focus regression in the checks. The local server uses HTTP/1.1 and does not represent Vercel multiplexing, so this is lab evidence, not production.

**PRD budget.**

| Item | Target | Local result |
|---|---:|---|
| Initial mobile transfer | ≤ 1000 KiB | ~197.8 KB — met |
| Initial JavaScript | ≤ 170 KiB | 28.5 KB local + 25.9 KB GSAP after load = 54.4 KB — met |
| Initial CSS | ≤ 50 KiB | ~26.4 KB across the modules and entry point — met |
| Initial fonts | ≤ 100 KiB | 0 — met |
| Hero image | ≤ 150 KiB | 27.1 KB mobile / 66.3 KB desktop — met |
| Lighthouse Performance | median ≥ 91 | 97 mobile / 100 desktop — met |
| Mobile lab LCP | ≤ 2.0 s | 2.478 s — target not met; temporary exception approved on 2026-12-05, conditional on tests |
| CLS | ≤ 0.05 | 0 — met |
| TBT | ≤ 150 ms | 0 ms — met |

Mobile LCP remains 0.104 s above the 2.0 s target. The Project Owner approved a **temporary exception** on 2026-12-05, conditional on the tests they will run; the target was not declared met. There is no field data or physical-device measurement. Field INP was not measured; TBT is a lab diagnostic and does not replace INP.

### 5. Security and privacy

- **Dependencies:** the project has no runtime dependencies in `package.json`; the only declared dependency is the development CLI `@gltf-transform/cli`, updated to `^4.5.1` on 2026-12-05. `npm audit --json --ignore-scripts` after the update reports 4 moderate development packages (`@donmccurdy/caporal`, `@gltf-transform/cli`, `glob`, `minimatch`), 0 high and 0 critical. Exploitability in the application was not demonstrated. CLI 4.5.1 produced a valid synthetic Draco GLB; compatibility with the project's real GLBs was not revalidated at this stage. See `docs/DEPENDENCY_TRIAGE_SPRINT5.md`.
- **Form:** `api/contact.js` accepts `POST` only; caps the local stream and declared `Content-Length` at 16 KiB; checks the serialized size of a pre-parsed body; returns 400 for invalid JSON or a non-object body, 413 for an oversized body and 500 without details for an unexpected error; validates company, phone, email and message; rejects control characters in the name; validates length before HTML escaping; uses a honeypot and a simulated provider in tests. The Vercel pre-parser limit, shared rate limiting, WAF, real runtime error types and production logging remain unverified.
- **Secrets:** `RESEND_API_KEY` and `EMAIL` are read only from `process.env` in the server-side handler; there is no reference to those values in the frontend. `.env` is ignored and untracked and was not read. A limited scan of sources, tests, local reports and added diff lines found no secret values; the only matches were a reference to the variable name and a synthetic test key. This is not a full secret audit; Git history, `NOTES.md` and `.vscode/settings.json` were not inspected.
- **Headers and configuration:** `vercel.json` declares `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, a restrictive `Permissions-Policy`, HSTS and a `Report-Only` CSP compatible with the inline import map (hash), unpkg, esm.run/jsdelivr, gstatic and WebAssembly. `upgrade-insecure-requests` was removed because it is ignored in Report-Only mode. A local harness applying the file's headers recorded no violations on initial load or when opening a 3D viewer; `connect-src blob:` was required for Draco. The CSP is not enforced in blocking mode, and the headers actually served by Vercel still need preview validation; Vercel rate limiting/WAF/logs remain unverified.
- **External links:** WhatsApp opens in the same tab and receives no form data; LinkedIn uses `target="_blank"` with `rel="noopener noreferrer"`. There is no analytics, tracker or data collection for the WhatsApp CTA.
- **Local tooling:** `scripts/optimize-glb.js` now passes file paths as arguments through `execFileSync`, validates file names and exits non-zero after a per-file failure; tests cover success, restoration and exit code. It should still be used only with trusted source files.

### 6. Accessibility and responsiveness

- **Keyboard and focus:** the floating WhatsApp button has a unique accessible name, is reachable by Tab after the footer, activates with Enter and shows a 2 px outline plus a background change on focus. The skip link, anchor navigation, form and Escape-to-close modal were exercised in a browser.
- **Touch target:** the floating button is 56 px tall, fixed in the bottom-right corner and stays within the viewport at 320, 360, 390 and 1440 CSS px; touch activation was intercepted in the test.
- **Text contrast:** body `#111111` on `#f3efe9` = 16.49:1; CTA text `#171717` on `#cdb38a` = 8.89:1 and on `#b99c73` = 6.89:1; hero text `#f4f4f2` on `#11161b` = 16.52:1; hero secondary text `#d3cdc2` on `#11161b` = 11.50:1; footer `#46423c` on `#f0ebe4` = 8.41:1. Values are calculated from tokens, not measured by an audit tool.
- **Focus:** the `.btn-primary` outline is now `2px solid #111111`, and fields use `2px solid #111111` with `outline-offset: 2px`. Measured contrast: 16.95:1 against the section, 7.25:1 against the button in the worst case and 18.88:1 against the field background. `tests/focus-contrast-browser-check.js` passed on desktop and emulated mobile.
- **Automated audit:** Lighthouse accessibility went from 96 to 100 on both profiles after fixing footer contrast and the brand accessible name. This covers the available automated checks; it is not a full WCAG certification.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, the GSAP reveal is not imported, viewer `autoRotate` is disabled and dynamic preference changes are observed; smooth scrolling becomes `auto`.
- **Responsiveness:** desktop 1440×960, mobile 390×844, 360×732 and a narrow 320 px width were checked; no horizontal overflow or out-of-viewport target was observed. This does not replace a physical-device test.

### 7. Recorded commands

The commands below were executed in the local environment during the delivery; they do not send email, messages or data to external services.

```bash
# Local flow with the API (authenticated Vercel CLI)
vercel dev --listen 127.0.0.1:4317 --yes

# Static-only server: it does not execute /api/whatsapp
python3 -m http.server 4317 --bind 127.0.0.1

# Node suite (smoke, static checks and handler with a mocked provider)
npm test

# Confirmation Lighthouse (one run per profile)
lighthouse http://127.0.0.1:4317/ --only-categories=performance \
  --chrome-flags="--headless=new --no-sandbox" \
  --output=json --output-path="$TMPDIR/engendrar-lh-confirm/mobile.json"
lighthouse http://127.0.0.1:4317/ --preset=desktop --only-categories=performance \
  --chrome-flags="--headless=new --no-sandbox" \
  --output=json --output-path="$TMPDIR/engendrar-lh-confirm/desktop.json"

# Browser regression (Playwright CLI already available)
playwright-cli -s=home-desktop open 'about:blank#http://127.0.0.1:4317/'
playwright-cli -s=home-desktop run-code --filename "$PWD/tests/home-browser-regression.js"
playwright-cli -s=home-desktop close
playwright-cli -s=home-mobile open 'about:blank#http://127.0.0.1:4317/' --mobile
playwright-cli -s=home-mobile run-code --filename "$PWD/tests/home-browser-regression.js"
playwright-cli -s=home-mobile close

playwright-cli -s=contact-navigation-desktop open http://127.0.0.1:4317/
playwright-cli -s=contact-navigation-desktop run-code --filename "$PWD/tests/contact-navigation-browser-check.js"
playwright-cli -s=contact-navigation-desktop close
playwright-cli -s=contact-navigation-mobile open http://127.0.0.1:4317/ --mobile
playwright-cli -s=contact-navigation-mobile run-code --filename "$PWD/tests/contact-navigation-browser-check.js"
playwright-cli -s=contact-navigation-mobile close

playwright-cli -s=whatsapp-desktop open http://127.0.0.1:4317/
playwright-cli -s=whatsapp-desktop run-code --filename "$PWD/tests/whatsapp-browser-check.js"
playwright-cli -s=whatsapp-desktop close
playwright-cli -s=whatsapp-mobile open http://127.0.0.1:4317/ --mobile
playwright-cli -s=whatsapp-mobile run-code --filename "$PWD/tests/whatsapp-browser-check.js"
playwright-cli -s=whatsapp-mobile close

playwright-cli -s=focus-desktop open http://127.0.0.1:4317/
playwright-cli -s=focus-desktop run-code --filename "$PWD/tests/focus-contrast-browser-check.js"
playwright-cli -s=focus-desktop close
playwright-cli -s=focus-mobile open http://127.0.0.1:4317/ --mobile
playwright-cli -s=focus-mobile run-code --filename "$PWD/tests/focus-contrast-browser-check.js"
playwright-cli -s=focus-mobile close

# Dependencies and diff integrity
npm audit --json --ignore-scripts
git diff --check
```

### 8. Verified results

- `npm test`: 63/63 tests passed in the current tree, including documentation, the WhatsApp endpoint, the GLB optimizer, security headers, the CSS manifest and anchor compatibility.
- Home regression: passed on desktop 1280×720 and emulated mobile 360×732; critical WebP image returned HTTP 200 in a single entry; six cards; form and contact link present; navigation to Sobre; no console error, `pageerror`, overflow or forbidden request.
- Contact navigation: passed on both profiles for the nav link, the header CTA and direct `/#contact`; the contact heading stayed within the viewport. Legacy hashes such as `/#contato` are redirected to the EN-US anchors.
- WhatsApp: passed on both profiles; unique accessible name, same tab, `fixed` position, visible focus, keyboard and touch activation intercepted, stayed local and made zero requests to `wa.me`, `/api/whatsapp` or `/api/contact`.
- Focus: `tests/focus-contrast-browser-check.js` passed on both profiles; solid 2 px outline and contrast ≥ 7.25:1 on the CTA and 18.88:1 on the field.
- Accessibility: Lighthouse 100/100 mobile and desktop; footer `color-contrast` and brand `label-content-name-mismatch` corrected.
- Performance Lighthouse: the final five-run Phase 2 series and confirmation are recorded in section 4; mobile LCP was 2.104 s there and is 2.478 s in the current modular entry, with a temporary exception approved on 2026-12-05 and conditional on tests.

### 9. Limitations and pending items

1. **Mobile LCP:** the current local median is 2.478 s in the modular entry (the Phase 2 reference was 2.104 s), above the 2.0 s target. The Project Owner approved a temporary exception on 2026-12-05, conditional on the tests they will run and on re-evaluation; the target was not declared met. Production and field data were not measured.
2. **WhatsApp:** `NUMERO_WHATSAPP` was added to the local `.env` by the owner; the value was not read. The variable must be configured in Vercel and `/api/whatsapp` validated in preview; service availability and behaviour in real apps were not tested externally. No message was sent.
3. **Vercel:** headers are declared in `vercel.json`, including a `Report-Only` CSP; the effective response, promotion of CSP to blocking mode, WAF, rate limit, pre-parser limits and production logs were not verified.
4. **Secrets and dependencies:** the secret scan was limited and did not cover Git history; no credential rotation occurred. CLI 4.5.1 was applied; 4 moderate development advisories remain, with no demonstrated exploitability.
5. **Devices and field:** there is no physical-device test, CrUX, RUM or field INP; results are from a local laboratory.
6. **Accessibility:** the automated audit is at 100, but forced-colors/high-contrast, 200%/400% zoom, 320 px reflow and screen readers still need manual verification; it is not a WCAG certification of the whole site.
7. **Delivery:** no deploy, commit or push occurred. Versioning was approved only for this file; the other documents in `docs/` remain ignored by Git.

### 10. Maintenance

- When changing the WhatsApp number, message or behaviour, update this document, the CTA and the tests; do not add form data to the URL or add tracking.
- When changing the hero, preserve the PNG fallback and the typed preload; re-measure five runs per profile before claiming a gain.
- When changing focus CSS, use an indicator with verifiable contrast and repeat the keyboard browser check.
- Keep `RESEND_API_KEY` and `EMAIL` only in the server-side environment; never include them in documentation, tests, logs or the repository.
- If security headers are added, test the inline import map, unpkg, esm.run/jsdelivr and gstatic before applying CSP/HSTS.
- Run `npm test` and the documented browser checks after any change; they do not replace a physical-device test or field data.
