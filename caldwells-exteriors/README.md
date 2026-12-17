# Caldwell's Exteriors

A responsive Next.js website for a luxury exterior cleaning business serving Roswell, Georgia.

## Requirements

- Node.js 20.9 or newer
- npm
- A Resend account and a verified sending domain
- Cloudflare Turnstile site and secret keys
- A Twilio account with an SMS-capable sending number

## Run locally

```bash
cd caldwells-exteriors
npm install
cp .env.example .env.local
```

Set the environment values in `.env.local`:

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Server-side Resend API key |
| `QUOTE_TO_EMAIL` | Inbox that receives quote requests |
| `QUOTE_FROM_EMAIL` | Verified sender address for Resend |
| `TURNSTILE_SECRET_KEY` | Server-side Cloudflare Turnstile secret |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public Turnstile site key |
| `TWILIO_ACCOUNT_SID` | Server-side Twilio account SID |
| `TWILIO_AUTH_TOKEN` | Server-side Twilio auth token |
| `TWILIO_FROM_NUMBER` | Twilio SMS-capable number in E.164 format |
| `QUOTE_SMS_TO` | Business phone that receives quote alerts, in E.164 format |
| `NEXT_PUBLIC_SITE_URL` | Canonical production website URL |

Start the development server:

```bash
npm run dev
```

The quote form sends only after server-side validation and Turnstile verification. It notifies the configured inbox through Resend and, when Twilio is configured, the destination phone by SMS. Quote details are sent through both channels when both are available. Without Resend or Turnstile configuration, the form displays an error instead of a success confirmation. If one provider is temporarily unavailable, the response reports which notification channel failed.

The API includes a honeypot and a small in-process rate limit. Configure an edge or shared-store rate limiter at deployment for multi-instance production use. Keep all secrets server-side; only the Turnstile site key and site URL are public.

SMS messages contain customer names, phone numbers, email addresses, property addresses, and project details. SMS is less private than email. Twilio trial accounts may require the destination phone to be verified first.

## Build and type-check

```bash
npm run typecheck
npm run build
```

## Before launch

- Replace the editorial Unsplash photography with licensed Caldwell's Exteriors project images. The comparison and gallery clearly identify their images as examples, not customer work.
- Add verified contact information and social profile URLs in `components/site-footer.tsx`.
- Set the production site URL, quote-form credentials, and destination SMS number.
- Confirm each photo has the right license and replace externally hosted photography with optimized local assets where possible.

No street address, phone number, reviews, credentials, years in business, or unconfirmed service areas are asserted in the site or structured data.
