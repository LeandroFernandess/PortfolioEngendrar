# Engendrar — Portfólio

Português (Brasil) | [English (US)](README.en-US.md)

Portfólio institucional da **Engendrar**, com foco em soluções mecânicas, modelagem CAD e apresentação de projetos industriais.

## Stack

- HTML, CSS e JavaScript Vanilla, sem framework de frontend. Localmente não há build; no deploy, a Vercel roda `scripts/build-css.mjs`, que achata os `@import` de `main.css` em um único CSS minificado e versiona o link no HTML (o repositório mantém os módulos).
- Three.js via import map para os previews 3D dos projetos.
- GSAP via CDN/ESM para animações de reveal.
- Funções serverless da Vercel em `api/contact.js` e `api/whatsapp.js`.
- Resend para envio do formulário de contato.
- Deploy na Vercel.

## Recursos

- Homepage com hero estático e identidade visual industrial.
- Header fixo, navegação por âncoras e layout responsivo.
- Cursor nativo do sistema, sem cursor customizado.
- Botão flutuante de WhatsApp com ícone + texto, sempre visível.
- Previews 3D dos projetos com carregamento por viewport, concorrência limitada e descarte ao fechar.
- Modal técnico com dados do projeto, imagens e modelo 3D quando disponível.
- Formulário de contato com validação no cliente e envio server-side.
- CSS do e-mail centralizado em `assets/css/email.css`.

## Estrutura

```text
.
├── index.html
├── README.md
├── README.en-US.md
├── package.json
├── package-lock.json
├── vercel.json
├── .gitignore
├── api/
│   ├── contact.js
│   ├── whatsapp.js
│   └── lib/
│       ├── http.js
│       ├── contact-validation.js
│       └── contact-email.js
├── assets/
│   ├── css/
│   │   ├── main.css
│   │   ├── base.css
│   │   ├── theme.css
│   │   ├── hero.css
│   │   ├── email.css
│   │   ├── layout/
│   │   │   ├── header.css
│   │   │   ├── sections.css
│   │   │   └── footer.css
│   │   └── components/
│   │       ├── actions.css
│   │       ├── services.css
│   │       ├── projects.css
│   │       ├── modal.css
│   │       └── forms.css
│   ├── data/
│   │   └── projects.json
│   ├── imgs/
│   │   ├── glb/              # modelos 3D dos projetos
│   │   ├── logo/             # hero, marca e fallback
│   │   └── projects/         # imagens dos projetos
│   └── js/
│       ├── main.js
│       ├── features/
│       │   ├── contact/
│       │   │   ├── index.js
│       │   │   ├── submit.js
│       │   │   └── validation.js
│       │   ├── hero/
│       │   │   ├── index.js
│       │   │   ├── HeroScene.js
│       │   │   ├── HeroCameraRig.js
│       │   │   ├── HeroAnimationLoop.js
│       │   │   ├── gear.js
│       │   │   ├── props.js
│       │   │   ├── background.js
│       │   │   ├── materials.js
│       │   │   └── palette.js
│       │   ├── projects/
│       │   │   ├── index.js
│       │   │   ├── cards.js
│       │   │   ├── details.js
│       │   │   ├── modal.js
│       │   │   └── preview-loader.js
│       │   ├── viewer/
│       │   │   ├── index.js
│       │   │   ├── scene.js
│       │   │   ├── controls.js
│       │   │   ├── lifecycle.js
│       │   │   ├── model-loader.js
│       │   │   └── fallback.js
│       │   └── reveal.js
│       └── shared/
│           ├── dom.js
│           ├── phone.js
│           ├── validation.js
│           └── disposable-domains.js
├── scripts/
│   ├── build-css.mjs
│   └── optimize-glb.js
├── tests/
│   ├── anchor-compatibility.test.mjs
│   ├── contact-api.test.mjs
│   ├── css-manifest.test.mjs
│   ├── dev-workflow.test.mjs
│   ├── jsdoc-documentation.test.mjs
│   ├── module-graph.test.mjs
│   ├── optimize-glb.test.mjs
│   ├── prd-webpagetest.test.mjs
│   ├── security-headers.test.mjs
│   ├── site-smoke.test.mjs
│   ├── whatsapp-redirect.test.mjs
│   ├── contact-navigation-browser-check.js
│   ├── cursor-browser-check.js
│   ├── focus-contrast-browser-check.js
│   ├── home-browser-regression.js
│   └── whatsapp-browser-check.js
```

## Rodando localmente

Para servir a home e as funções serverless, use o comando abaixo. Ele requer a CLI da Vercel autenticada (`vercel login`):

```bash
vercel dev --listen 127.0.0.1:4317 --yes
# abrir http://127.0.0.1:4317
```

O `vercel dev` executa `/api/whatsapp` e usa o ambiente do projeto. Não use um script `npm run dev` que chame `vercel dev`: a Vercel detecta a invocação recursiva e aborta. Para apenas visualizar arquivos estáticos, sem API, ainda é possível usar `python3 -m http.server 4317`; nesse modo, o botão de WhatsApp retorna 404.

## Variáveis de ambiente

Configure no ambiente local ou na Vercel:

- `NUMERO_WHATSAPP` — número usado por `/api/whatsapp`; o endpoint remove caracteres não numéricos e exige 10 a 15 dígitos.
- `RESEND_API_KEY` — chave da API Resend.
- `EMAIL` — destinatário do formulário de contato.

Nunca versione `.env` nem valores reais de credenciais.

## WhatsApp

O botão flutuante aponta para `/api/whatsapp`. A função server-side lê `NUMERO_WHATSAPP`, monta a URL `https://wa.me/<numero>?text=...` e responde com um redirecionamento 302 na mesma aba. O número não é embutido no HTML; o site não envia mensagem automaticamente nem inclui dados do formulário na URL.

## Testes

```bash
npm test
```

A suíte cobre smoke HTTP/HTML, contato, endpoint de WhatsApp, cabeçalhos/CSP, otimizador GLB e documentação. Os testes usam valores sintéticos, não enviam e-mail ou mensagem real e não seguem o redirecionamento do WhatsApp.

## Deploy

A rota de deploy é a Vercel. Antes de publicar:

1. Configure `NUMERO_WHATSAPP`, `RESEND_API_KEY` e `EMAIL` no ambiente correto.
2. Valide as funções e os headers em preview.
3. Confirme o resultado em dispositivo real e com dados de campo quando disponíveis.
4. Publique somente com autorização explícita.
