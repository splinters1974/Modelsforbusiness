# Prospect demo: quote approval tool

A password-protected demo you can brand for a prospect and send as a private link. It runs as a Cloudflare Worker on `<name>.modelsforbusiness.workers.dev`.

Live example (fictional client): https://demo-northbridge.modelsforbusiness.workers.dev

## Make one for a new prospect

1. Copy `worker.js` and edit `CONFIG` at the top:
   - client name and short name
   - brand colours
   - day rates, overhead %, contingency levels
   - target margin, margin floor, discount limit, director value limit
   - set `example: false` for a real prospect
2. Deploy as a new Worker called `demo-<prospect>` with two secrets:
   - `DEMO_PASSWORD`: the password you send them
   - `COOKIE_SECRET`: a long random string (for example, `openssl rand -hex 32`)
3. Turn on the workers.dev route for it.

Claude can do steps 2 and 3 through the Cloudflare connector.

## How the protection works

- Every page needs the password. On success, the visitor gets a signed, HttpOnly cookie that lasts 7 days.
- The password and signing key are Worker secrets, never in this code.
- Pages are marked noindex and are never cached.
- Wrong passwords get a short delay.
- To revoke access, change `DEMO_PASSWORD` and `COOKIE_SECRET`, or delete the Worker.

This is suitable for demos. Anything holding a client's real data should use Cloudflare Access with named users.

`../quote-price-checker.html` is the public Quote Price Checker example: https://quote-price-checker.modelsforbusiness.workers.dev
