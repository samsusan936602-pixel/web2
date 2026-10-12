# KAYVORA remote maintenance after local cleanup

Backup date: 2026-10-12 (Asia/Shanghai).

## Source of truth

- Private repository: https://github.com/samsusan936602-pixel/web2
- Editable source: repository `main`, including the Alibaba migration and payment retirement changes.
- Backup release: `backup-2026-10-12`, with `project-files.zip`, its SHA-256 checksum, and a per-file manifest. This contains both `web2` and the older `web2-deploy-build` copy, excluding reinstallable dependencies, caches, Git internals, and credentials.
- Local project source, assets, generated exports, screenshots, and Git checkout are removed only after a fresh remote clone and backup attachment hash verification.
- Local SSH credentials stay under `C:\Users\app\.ssh`; GitHub credentials stay in the existing credential manager. They are never committed or uploaded.

## Restore source locally

Run from the project parent, using a new destination if `web2` still contains the local maintenance notes:

```powershell
git clone https://github.com/samsusan936602-pixel/web2.git web2-work
Set-Location web2-work
npm ci
npm test
npm run test:storefront
npm run test:aliexpress
npm run typecheck
npm run build
```

Historical exports, screenshots, and the older deploy copy can be downloaded separately:

```powershell
gh release download backup-2026-10-12 --repo samsusan936602-pixel/web2 --dir recovered-backup
Get-FileHash recovered-backup\project-files.zip -Algorithm SHA256
Expand-Archive -LiteralPath recovered-backup\project-files.zip -DestinationPath recovered-files
```

Compare the archive hash with `project-files.zip.sha256`. Read `AGENTS.md` and the startup documents before changing the source.

## Maintain on the Alibaba server

- Last documented host: `47.85.90.246`; site: `https://orscmakeyon.com`.
- Last documented active release: `/var/www/kayvora/releases/20260902165100`, selected by `/var/www/kayvora/current`.
- The deployed site is a Next.js static export. HTML/CSS can be edited on the server, but React/TypeScript behavior needs source changes and a rebuild.
- For server-side source development, authenticate to GitHub privately, clone the repository into a separate source directory, install dependencies, edit, test, build, and publish a new static release. Do not place credentials or private Git files in the public web root.
- Save server edits back to GitHub; otherwise the next repository deployment can overwrite them.
- Repository edits do not deploy automatically. Build and release deployment are still required.
- SSH tests on 2026-10-12 did not authenticate with the locally available tested keys. Server access must be restored with the correct account/key through the cloud console before remote maintenance. No server files were changed during this backup task.
- Preserve unrelated `geranoveltis.com`, its Nginx configuration, and `geranoveltis-checkout.service` on the shared instance.
- Payment checkout remains disabled in the current source. Historical backup archives can contain retired payment implementations; do not redeploy them as the current release.

## Deployment shape

1. Change and commit source on the local restored checkout or a private server checkout.
2. Run the repository validation commands and build a fresh `out` directory.
3. Upload the static export to a new `/var/www/kayvora/releases/<timestamp>` directory.
4. Check the release, switch `/var/www/kayvora/current`, run `nginx -t`, then reload Nginx.
5. Verify the homepage, product pages, disabled checkout, and unrelated sites.

The server paths above are from project handoff documentation, not a new authenticated server inspection.
