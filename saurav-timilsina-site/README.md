# Saurav Timilsina: personal website

Static website for https://sauravtimilsina.com.np, deployed as a **Cloudflare Worker with static assets**.
A tiny Worker (`src/worker.js`) answers `/api/contact`; everything else is served straight from `public/`.
No build step, no frameworks, no third-party scripts.

## Folder layout (this exact layout must be at the ROOT of your GitHub repo)

```
wrangler.jsonc          <- tells Cloudflare where the site is. Without it, deploy fails with
                           "Could not detect a directory containing static files".
package.json
src/worker.js           contact endpoint (reads secrets, not published as a page)
public/                 THE WEBSITE
  index.html, data.js, style.css, script.js
  labs.html, network-lab / soc-lab / subnet-lab / crypto-lab / packet-lab (.html + .js)
  labs.js, lab.css, _headers (security headers), 404.html, robots.txt, sitemap.xml, .well-known/
.dev.vars.example       template for local secrets
README.md, .gitignore, .editorconfig, .vscode/
```

## Fix for the "Could not detect a directory containing static files" error

1. On your computer, make sure the project folder contains `wrangler.jsonc`, `package.json`, `src/` and `public/`
   (unzip the latest zip and copy everything into your repo, replacing old files).
2. Commit and push to GitHub:
   ```
   git add -A
   git status        (check: wrangler.jsonc, src/worker.js and public/ are listed)
   git commit -m "Add Cloudflare Workers config"
   git push
   ```
3. Open your repository on github.com and confirm `wrangler.jsonc` is visible **at the top level**, not inside another folder.
   If your files sit inside a subfolder, set Cloudflare > your Worker > Settings > Build > **Root directory** to that subfolder.
4. In Cloudflare > your Worker > Settings > Build, use:
   - Build command: *(leave empty)*
   - Deploy command: `npx wrangler deploy`
5. The `name` in `wrangler.jsonc` (default `saurav-timilsina`) must equal your Worker's name in Cloudflare.
   If your Worker has a different name, edit that one line, push again.

## Keeping personal details out of GitHub

- Your email address and phone number are **not in any file**. They are encrypted secrets in Cloudflare.
- `.dev.vars` (local secrets) is git-ignored. Never commit it.
- Do not add your original CV PDF to the repo: it contains your phone number and email.
  For the CV download button, use a copy without them.
- Before each push, run `git status` and check only the files you expect are listed.

### Add the secrets (once)

Cloudflare > your Worker > **Settings** > **Variables and Secrets** > Add (type **Secret**):

| Name | Value |
|---|---|
| `CONTACT_EMAIL` | your email address |
| `CONTACT_PHONE` | international format, for example `+97798XXXXXXXX` |

Deploy again afterwards. Or from a terminal: `npx wrangler secret put CONTACT_EMAIL`

A visitor who clicks "Email me" must receive your address to open their mail app, so a determined person can still
get it. This setup stops scrapers reading your page source or your GitHub repo. Add a Cloudflare rate-limiting rule for
`/api/contact` (for example 5 requests per minute per IP) to slow bots.

## Edit in VS Code

1. File > Open Folder > the project folder. Install the recommended extensions (Live Server).
2. Right-click `public/index.html` > **Open with Live Server**. (Email/Call buttons need the Worker, so they only work
   on the live site or with `npm run dev`.)

Almost everything you change is in `public/data.js`:

| I want to... | Change |
|---|---|
| Add a project / certificate / job | `projects` / `certs` / `experience` |
| Post news or a write-up | `news` / `posts` |
| Add a TryHackMe link | `links.tryhackme` |
| Show a CV download | put a CV without phone/email in `public/`, set `cv: "/YourCV.pdf"` |
| Add a lab to the lists | `labs` |

New SOC cases: `CASES` in `soc-lab.js`. Network scenarios: `SC` in `network-lab.js`. Packet captures: `CAPS` in `packet-lab.js`.

## Test locally with the real headers and contact endpoint

```
npm install
copy .dev.vars.example to .dev.vars and put your real values in it
npm run dev
```

Rules that keep the site secure: no inline `<script>`, no inline `style="..."`, no external scripts or fonts.

## Deploy

- **GitHub (recommended):** connect the repo to your Worker (Workers & Pages > your Worker > Settings > Build). Every push deploys.
- **From your computer:** `npm install`, `npx wrangler login`, `npm run deploy`.
- **Custom domain:** Worker > Settings > **Domains & Routes** > Add > Custom domain > `sauravtimilsina.com.np`.

## After the first deploy

- SSL/TLS Full (strict), min TLS 1.2, Always Use HTTPS, HSTS on, DNSSEC on.
- Bot Fight Mode, WAF managed rules, rate limit on `/api/contact`.
- DNS: TXT `@` = `v=spf1 -all`, TXT `_dmarc` = `v=DMARC1; p=reject`, plus a CAA record.
- Two-factor login on Cloudflare, GitHub, your registrar and your email.
- Disable the `workers.dev` address if you do not need it (Worker > Settings > Domains & Routes).
- Check https://securityheaders.com and https://observatory.mozilla.org.
