# Mini games deployment — 2026-10-17

## Live URLs
- Launcher: https://lishengms.com/games/
- 大鱼吃小鱼: https://lishengms.com/games/fish-game/
- 侏罗纪公园：绿甲龙群龙大战: https://lishengms.com/games/jurassic-ankylosaurus/

## Source and release
- Public repository: https://github.com/stevensia/game (default branch `main`). Cloned into `/root/.openclaw/workspace/projects/game`; no pre-existing checkout or uncommitted source changes.
- Upstream source: `70966ef`.
- Mobile/launcher commit: `014715f415eba2673f4ccfc2b5e16a2d3ccbbd0c`.
- Deployed source commit: `9205ee28b03d7dabf32bd626f53d5b1025256a27` (runtime regressions and landscape fix).
- Release directory: `/var/www/lishengms-games/releases/9205ee28b03d7dabf32bd626f53d5b1025256a27`.
- Atomic live symlink: `/var/www/lishengms-games/current`.
- Private manifest: `/root/.local/state/game-deployment/20261017T123016Z/manifest.json`.
- Local commits only; no push, DNS changes, new certificates, global dependencies, backend process or Gateway changes.

## Review and mobile fixes
Both games are native static HTML/CSS/JS with no package dependencies, external scripts, analytics or backend API. Runtime source inspected; no credential material found. Only six allowlisted runtime files were deployed; no repository metadata, test files, Markdown documentation or configs are served.

Fish already has responsive canvas/DPR handling, keyboard controls, captured multi-pointer direction buttons, cancellation/blur cleanup, optional audio and pause/win/loss/restart logic. Phone direction buttons were originally below the large canvas and instructions, requiring scrolling away from play. They now remain reachable in a floating lower-right pad on narrow screens with safe-area offsets and document bottom spacing. Rules and rendering remain unchanged.

Dinosaur only supported mouse movement; phones could attack but not move. Converted canvas movement to Pointer Events with capture, correct logical-coordinate conversion and cancellation/lost-capture/blur cleanup. Added phone-safe scrolling start/end overlays (nonshrinking children), compact HUD/cards/actions, safe-area/dynamic viewport sizing, short action labels for portrait and landscape phones, and touch instructions. Kept a minimum playable logical world and rescale entity positions when rotating/resizing. Fullscreen calls are optional on browsers without that API. Both identical original dinosaur entry files remain identical. No scoring, combat, difficulty or winning rules changed.

## Verification
- `node --test fish-game/game.test.js tests/mobile.test.js`: **20/20 passing**.
- TDD: new touch/overlay tests failed before repairs; landscape label test failed before its CSS change.
- Full dinosaur script executed in a Node VM DOM/canvas harness at logical viewport inputs 360×800, 390×844, 844×390 and 1440×900; start, movement, resize/rotation, score win, loss and restart exercised. This is runtime logic verification, **not rendered browser visual testing**.
- Fish JS and embedded dinosaur JS passed `node --check`.
- Public HTTPS checked with normal system TLS validation (no insecure flag); launcher and all six runtime files are HTTP 200 and byte-identical to committed source. All local HTML links/resources resolve to HTTP 200. MIME types correct: HTML, CSS, JavaScript. Detailed file hashes in `public-verification.json`.
- `/games?test=1` redirects to `/games/?test=1`.
- Unknown file returns 404, not an HTML SPA fallback. Hidden/config/source-map probes blocked; test files not deployed.
- Existing Portal still redirects to login (302); existing private stock route still requires authentication (401).
- Nginx config change is only the new `/games` redirect and `/games/` static location. `nginx -t` passed before `nginx -s reload`; existing unrelated aiimage2 duplicate MIME warning was already present.

### Browser limitation
Managed browser start timed out twice. Browser doctor reported an enabled/launchable Chromium profile but no running CDP browser. No browser launch flags or sandbox policy were changed or bypassed. Therefore no real touchscreen/UI rendering, physical-device Safari/Chrome, sound playback or screenshots were verified. Runtime tests and static CSS checks do not replace that visual validation.

## Rollback
Previous release remains intact. To roll back only the game content atomically (no Nginx reload required):

```sh
ln -s /var/www/lishengms-games/releases/014715f415eba2673f4ccfc2b5e16a2d3ccbbd0c /var/www/lishengms-games/rollback.next
mv -T /var/www/lishengms-games/rollback.next /var/www/lishengms-games/current
```

To remove this deployment's routing entirely, remove **only** the commented Mini games location block from `/etc/nginx/sites-enabled/lishengms`, inspect the diff, then run `nginx -t && nginx -s reload`. The exact original configuration is privately backed up at `/root/.local/state/game-deployment/20261017T123016Z/lishengms.before`. Compare before restoring; do not overwrite concurrent site changes. No existing site files need deletion.
