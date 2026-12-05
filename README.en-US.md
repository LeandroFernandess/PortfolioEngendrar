# Engendrar — Portfolio

[Português (Brasil)](README.md) | English (US)

Institutional portfolio for **Engendrar**, focused on mechanical solutions, CAD modeling and industrial project presentation.

## Stack

- HTML, CSS and Vanilla JavaScript, with no frontend framework or build step.
- Three.js via import map for project 3D previews.
- GSAP via CDN/ESM for reveal animations.
- Vercel serverless functions in `api/contact.js` and `api/whatsapp.js`.
- Resend for contact-form delivery.
- Deployment: Vercel.

## Features

- Homepage with a static hero and an industrial visual identity.
- Fixed header, anchor navigation and responsive layout.
- Native system cursor, with no custom cursor.
- Floating WhatsApp button with icon + text, always visible.
- Project 3D previews with viewport loading, limited concurrency and cleanup on close.
- Technical modal with project data, images and a 3D model when available.
- Contact form with client-side validation and server-side delivery.
- Email CSS centralized in `assets/css/email.css`.

## Structure

```text
.
├── index.html
├── README.md
├── README.en-US.md
├── PRD.md
├── vercel.json
├── api/
│   ├── contact.js
│   └── whatsapp.js
├── assets/
│   ├── css/
│   ├── data/
│   ├── imgs/
│   └── js/
├── tests/
└── docs/
    └── WEB_EXPERIENCE.md
```

## Local run

To serve the home page and the serverless functions, use the command below. It requires an authenticated Vercel CLI (`vercel login`):

```bash
vercel dev --listen 127.0.0.1:4317 --yes
# open http://127.0.0.1:4317
```

`vercel dev` executes `/api/whatsapp` and uses the project environment. Do not use an `npm run dev` script that calls `vercel dev`: Vercel detects the recursive invocation and aborts. To view static files only, without the API, you can still use `python3 -m http.server 4317`; in that mode, the WhatsApp button returns 404.

## Environment variables

Configure locally or in Vercel:

- `NUMERO_WHATSAPP` — number used by `/api/whatsapp`; the endpoint strips non-digits and requires 10 to 15 digits.
- `RESEND_API_KEY` — Resend API key.
- `EMAIL` — contact-form recipient.

Never commit `.env` or real credential values.

## WhatsApp

The floating button points to `/api/whatsapp`. The server-side function reads `NUMERO_WHATSAPP`, builds `https://wa.me/<number>?text=...` and returns a same-tab 302 redirect. The number is not embedded in the HTML; the site never sends a message automatically and never adds form data to the URL.

## Tests

```bash
npm test
```

The suite covers HTTP/HTML smoke checks, contact, the WhatsApp endpoint, headers/CSP, the GLB optimizer and documentation. Tests use synthetic values, do not send real email or messages and do not follow the WhatsApp redirect.

## Deployment

The deployment target is Vercel. Before publishing:

1. Configure `NUMERO_WHATSAPP`, `RESEND_API_KEY` and `EMAIL` in the correct environment.
2. Validate the functions and headers in preview.
3. Confirm the result on a real device and with field data when available.
4. Publish only with explicit authorization.
