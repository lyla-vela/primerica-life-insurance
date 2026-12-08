# Primerica Life Insurance — Lila Vela Martinez

A public, GitHub/Vercel copy of Lyla's Primerica life insurance site — basic term life insurance information only, in the centered editorial template with light grey and blue colors.

- **Advisor:** Lila Vela Martinez — call or text **(408) 223-5769**, email **lilavelamartinez@gmail.com**
- **Palette:** light grey background `#eef1f4`, near-white boxes `#fbfcfd`, grey-blue tinted band `#e3e9ee`, blue accents `#3f8fd2`, pale blue `#9cc4e8`, Newsreader display font
- **Topic:** Primerica term life insurance, just the basics

## What is on the site

- Hero: "If something happened to you, life insurance protects them." — call/text buttons and the same office hero picture as the Roth IRA site (`hero-advisor.webp`: blonde advisor in a sage-green blazer showing a client a laptop chart, in a bright office with plants).
- Stats strip: 10–15× yearly income, 35 yrs term lengths, 100% of the benefit to the family named.
- The basics, as numbered 01–04 rows: what it is, what it pays for, how much coverage, how long it lasts.
- Interactive coverage estimator: household income ($20,000–$250,000, default $60,000), years to replace (1–25, default 10), debts to clear ($0–$500,000, default $50,000), final expenses fixed at $15,000. Default result: **$665,000** ($600,000 income + $50,000 debts + $15,000 final expenses). Labeled a rough starting point only — not a quote or recommendation.
- Getting covered in 3 simple steps: send the form, talk with Lila, apply and get covered.
- Callback form: full name, age, phone number, optional note.
- Advisor card for Lila, with call / text / email buttons.
- Keyword-gated callback list, keyword **`empowering`** (case-insensitive).

## How the callback works in this public version — the backend

The form posts to `POST /api/lead` (a Vercel serverless function in `api/lead.js`), which emails the lead to **lilavelamartinez@gmail.com** via FormSubmit (`https://formsubmit.co/ajax/lilavelamartinez@gmail.com`). FormSubmit needs no API key and no secret is stored in this repo.

**Important first-time step:** FormSubmit sends an activation email to Lila the first time a form is submitted to a new address. Lila must click the activation link in that email before FormSubmit delivers later emails. Until she does, the site honestly reports the email as "pending activation" and tells the visitor to text/call Lila directly. The API returns `email: "sent"`, `"pending-activation"`, or `"failed"` — the page never claims an email was sent when it was not.

The lead is also saved in the visitor's browser (`localStorage`, key `primerica-life-insurance-leads`) as a backup, and shown in the keyword-gated list in that same browser.

## Limitations vs the Muse version

- There is no shared server database here, so the keyword-gated list shows only the leads saved in the browser it is opened in. Lila's inbox (the email from `/api/lead`) is the shared record of every request.
- The keyword check is client-side here, not server-side — a simple privacy screen, not strong security.
- No text is sent automatically. After submitting, the visitor gets a one-tap prefilled text (`sms:+14082235769`) and a call button (`tel:+14082235769`).
- Educational information only. This is not insurance, tax, legal, or investment advice.

## How to run it locally

No build step for the static files. Open `index.html` in a browser, or serve the folder:

```bash
cd primerica-life-insurance
python3 -m http.server 8000
# then open http://localhost:8000
```

Note: the form's `/api/lead` route only runs when deployed on Vercel (or with `vercel dev`). Locally, the form will report the email as failed and still save the lead in the browser.

## Deploy to Vercel

Import the GitHub repository in the Vercel dashboard (or link it with `vercel` in the repo). Vercel serves the static files as-is and runs `api/lead.js` as a serverless function. No build command, no environment variables required for the FormSubmit path.

## Files

- `index.html` — page content and hero picture (`hero-advisor.webp`)
- `styles.css` — light grey / blue styling, responsive, reduced-motion support, dark-mode palette
- `app.js` — coverage estimator, form → `/api/lead`, localStorage leads, keyword gate
- `api/lead.js` — serverless function that emails each lead to lilavelamartinez@gmail.com via FormSubmit
- `hero-advisor.webp` — hero picture, byte-for-byte the same office picture as the Roth IRA site
- `hero-advisor.jpg` — JPG copy of the same picture (for Facebook, which does not accept WebP)
- `vercel.json` — Vercel config (clean URLs, no build step)
- `README.md` — this file
