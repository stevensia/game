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

---

# Animal Island addition — 2026-10-17 22:35 CST

## Current authoritative source and release (supersedes original source-location note)
- Authoritative checkout: `/opt/Games`, branch `main`. Existing HEAD at inspection: `e7a6d11`; working tree was clean. Existing remotes inspected, no fetch/merge/reset/push performed. Remote-tracking `origin/main` remains `70966ef` (local knowledge only; not a fresh remote query).
- New game: https://lishengms.com/games/animal-island/
- Launcher: https://lishengms.com/games/ now has one additional card; both old games remain available at the original URLs above.
- Deployed runtime commit: `2f5c30ae2a4e45f0ac76e050b1444ee900286464` (`feat: 新增动物岛恐龙接桥智力闯关`).
- Live atomic symlink: `/var/www/lishengms-games/current` → `/var/www/lishengms-games/releases/2f5c30ae2a4e45f0ac76e050b1444ee900286464`.
- Previous live release retained unchanged: `/var/www/lishengms-games/releases/9205ee28b03d7dabf32bd626f53d5b1025256a27`.
- Private manifest: `/root/.local/state/game-deployment/20261017T143553Z/manifest.json`; HTTPS/hash/MIME/probe evidence: adjacent `public-verification.json`.
- Eleven explicit runtime files materialized from the committed Git blobs, then atomic symlink swap. No `.git`, docs, tests, package metadata, secrets or dependencies copied. No nginx configuration or reload, no backend, no Gateway/service changes.
- Both old games' five runtime files compared byte-for-byte with previous live release **before** switching. No concurrent/unrelated worktree edits were present; no other AI changes overwritten. No old workspace clone used.

## Child-fit, mechanics and difficulty
See `docs/animal-island-qa.md` and `docs/plans/2026-10-17-animal-island.md` for design and implementation detail. Twelve distinct 4×4/5×5 maps progress through two tutorials, four route-observation puzzles, three fixed-bridge/rock detours and three egg-before-mother choices. Last three have actual shorter egg-less alternatives that fail under the real egg-order rule. Later puzzles intend spatial observation and short planning, not just shape pairing; age/experience fit still needs child playtesting, and no IQ/scientific age claim is made.

Three-stage adaptive hints, undo/reset, free level map/continue, optional sound, reduced-motion support, local completion restore with corrupt/private-mode fallback, confirmation before clearing progress, cancellable dinosaur walking, egg pickup/carry and reunion animations. Each group of three distinct completions restores a visible habitat/animal; replay cannot duplicate rewards. No timers, lives, ads, tracking, accounts, precise dragging or required keyboard controls.

## Verification performed
- `node --test fish-game/game.test.js tests/*.test.*`: **34/34 passing**, including all **20 existing** tests.
- All 12 start unsolved and solver-produced actual rotations pass reciprocal path tracing. Solver initial metrics (path tiles / clockwise taps / expansions): `4/2/4, 6/8/10, 9/11/16, 8/10/12, 11/12/20, 11/14/31, 9/7/11, 11/6/12, 11/10/19, 9/11/19, 11/10/20, 9/8/22`. Also 192 arbitrary rotation states solved; hard budget exhaustion, boundary, broken link, loop, premature mother, fixed tiles, undo/reset and save guards tested. These metrics are not human difficulty/time claims.
- Actual UI handlers executed in Node VM DOM harness for rotation/undo, hint cycle, full successful level, repeat reward deduplication, reload progress, reset/change-level stale callback cancellation, egg-less failure, storage failure/corruption and progress-clear confirmation. This is **not** real browser/touch/layout validation.
- Default-TLS public HTTPS checks: launcher, both old game directories, new game directory and all eleven runtime files HTTP 200, correct HTML/CSS/JavaScript MIME and hashes equal committed source. `.js` extensions deliberately preserve existing nginx module MIME compatibility.
- Missing asset `animal-island/not-a-file.js` returns **404**, not HTML 200. `.git`, docs and package metadata blocked (403); tests absent (404). `/games?test=1` keeps its query in the 301 redirect to `/games/?test=1`.
- Existing private Portal still 302 redirects to authentication; existing stock page still 401. Authentication/configuration untouched.
- Browser status checked, one ordinary start attempt timed out, doctor reports launchable/not running. No policy bypass or launch-flag changes. Therefore no rendered screenshots, real 360/390 portrait or 844×390 landscape acceptance, real mobile Safari/Chrome touch, sound playback, browser runtime console/network or child playtest is claimed. Responsive CSS and VM tests are coverage, not substitutes for these checks.

## Atomic rollback for this addition
No nginx reload required; old content remains intact:

```sh
ln -s /var/www/lishengms-games/releases/9205ee28b03d7dabf32bd626f53d5b1025256a27 /var/www/lishengms-games/rollback-animal.next
mv -T /var/www/lishengms-games/rollback-animal.next /var/www/lishengms-games/current
```

Inspect current pointer before any later rollback; do not undo a newer deployment. This removes only the new published game/card by restoring the prior complete static release; source commits remain local for review. Deployment recording is a subsequent documentation-only commit; runtime files stay exactly at the deployed source commit above.

# Animal Island v2 — 2026-10-18 08:19 CST

- Authoritative source remains `/opt/Games`; initial HEAD `a890546`, clean checkout. No fetch/reset/merge/push; no other game runtime edits.
- Feature commit: `ef483a4184dc009113e1f3da19309420fc3d3747` (`feat: 升级动物岛多主题智力闯关与场景动效`). Self-review fix/runtime release: `f60b19c35829bc3fe56b033ace39e24527c93bc5` (`fix: 即时同步接桥过关的家园修复进度`).
- Live URL unchanged: https://lishengms.com/games/animal-island/ . Launcher now describes four real game types / 20 levels.
- Current: `/var/www/lishengms-games/current` → `/var/www/lishengms-games/releases/f60b19c35829bc3fe56b033ace39e24527c93bc5`.
- Immediate previous release retained: `/var/www/lishengms-games/releases/ef483a4184dc009113e1f3da19309420fc3d3747`. Original v1 remains `/var/www/lishengms-games/releases/2f5c30ae2a4e45f0ac76e050b1444ee900286464`.
- Final private evidence: `/root/.local/state/game-deployment/20261018T001917Z/{manifest.json,public-verification.json}`. Public-safe evidence copy: `docs/animal-island-v2-public-verification.json`.
- 20 explicit runtime files built only from committed blobs; JS imports checked against allowlist (including four new chapter modules). No .git/docs/tests/package/config/dependencies published. Both old games' five runtime files byte-identical to previous release and initial v1 release.
- Default-TLS HTTPS checks: 20/20 files status 200, expected MIME, byte hashes equal committed source, `Cache-Control: no-cache`; launcher/new game/old two directories 200 and exact HTML; missing asset 404. 25 checks total. No Nginx changes/reload, no routes/auth/Gateway changes.
- Full repository tests: 41/41 (original 34 retained). Actual sandbox Chromium with existing nobody uid and independent temp runtime server: four viewports × four chapters = 16 screenshots; all 20 levels wrong/right/undo/reset/hints/replay/next/reload; stale walk cancellation and save failure/migration/clear-confirm tests passed. No page exceptions or >=400 asset responses. Four additional final public HTTPS screenshots and chapter-load smoke passed.
- Normal Chromium sandbox enabled, never passed no-sandbox. Native browser tool failed startup before successful non-root existing-binary fallback. No global browser install, user creation, kernel/security change or repository chmod.
- Screenshot artifacts: `/root/.openclaw/workspace/artifacts/animal-island-v2/` (`public-{bridge,fish,bird,nuts}-390x844.png` and four-size local captures). These are rendered screenshots, not SVG mockups. Model image input unavailable: generated captures and programmatic geometry checks are not manual pixel-level art review. Real physical mobile/Safari/audio listening and child playtest still required. No IQ/age-validation claim.
- v1 saves conservatively map only old completed indexes 2/6/9/10/11 to bridge-1..5. Old index 9 never becomes fish completion. Other new chapters start uncompleted; replay completion rewards deduplicated.

Rollback only after inspecting the current pointer (never override a newer release): create a fresh symlink to either retained release above, then `mv -T` over `current`; no nginx reload is required. Prefer original v1 `2f5c30a...` for a full v2 rollback, or `ef483a4...` for immediate prior content. Do not delete the retained release directories.
