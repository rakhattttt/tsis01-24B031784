# Deployment and launch

## Hosting platforms (all must use HTTPS)

| Platform | Used for | URL | HTTPS |
| --- | --- | --- | --- |
| InfinityFree (free plan) | hosting the website | https://r24b031784.xo.je | yes, InfinityFree's shared certificate for free subdomains (issued automatically; the dashboard says custom SSL is not supported for free subdomains) |
| GitHub | public source repository | https://github.com/rakhattttt/tsis01-24B031784 | yes |
| Claude Code (claude.ai) | vibe coding platform | used through claude.ai; the sessions are private to my account, so the public evidence is in `ai/` | yes |

No host or domain was bought. `xo.je` is one of InfinityFree's free subdomain extensions; I chose it because the dashboard did not accept the `freedev.app` form I tried first.

## Public URL

https://r24b031784.xo.je

## Release tag

`v1.0` on commit FINAL_SHA (full 40-character SHA: `git rev-parse v1.0`).

## Launch date

LAUNCH_DATE

## Steps

1. Created an InfinityFree account and a hosting account with the free subdomain `r24b031784.xo.je` (1 December 2026, 15:28 UTC+5). SSL: automatic for free subdomains.
2. Uploaded the contents of `src/` (including the hidden `.htaccess`) into `htdocs/` with the InfinityFree File Manager (over HTTPS) and removed InfinityFree's default `index2.html`.
3. Opened the HTTPS URL in a browser, then ran the automated suite against it (`BASE_URL=https://r24b031784.xo.je npx playwright test`) and checked every page in all three languages on desktop and on a phone.

## Screenshots

HOSTED_SCREENSHOTS

## Checks on hosted site

HOSTED_CHECKS

## Hosting limitations

- **Bot protection:** InfinityFree's free plan shows a short JavaScript check to new visitors and may set a technical cookie (`__test`). Real browsers pass it automatically; tools without JavaScript (for example `curl`) only see the check page.
- **Outage seen at setup:** when the account was created the dashboard warned that websites on one InfinityFree server IP were unreachable. If the site does not open, the cause can be on the host's side; the repository has the full source.
- **No server-side e-mail:** PHP `mail()` is disabled on the free plan, so the contact form opens the visitor's own e-mail app (`mailto:`). Very long Cyrillic messages make a long `mailto:` link that some mail apps may cut; the address is shown on the page as a fallback.
- **Limits of the free plan:** daily hit and CPU limits, no custom SSL on free subdomains, possible inactivity rules. A personal site with little traffic stays far below them.
- **`.htaccess` support:** headers apply only where the host enables `mod_headers`; see T-15 for what the host actually sends.
