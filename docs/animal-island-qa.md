# Animal Island: design and verification

## Scope and child-fit
Native dependency-free tap-to-rotate bridge puzzle; 12 independent 4×4/5×5 maps. Levels 1–2 teach straight/curved connections; 3–6 route observation; 7–9 fixed bridges and rock detours; 10–12 require collecting an egg before reaching the mother. All three egg levels have a separately solvable shorter egg-less route, tested to fail gently under the real egg rule. Fixed tiles and rocks never rotate. There are no dragging, speed, lives, ads, accounts or network data submissions.

Intended for a 7-year-old who wants observation and a little planning, not shape matching only. Later forks require planning beyond the immediate next bridge. No scientific intelligence/age validation or minute-to-complete claims: child playtest remains outstanding.

## Implementation
- Hand-drawn inline SVG dinosaurs, bridge planks, river, egg pickup/carry animation, reunion bounce and habitat animals. Every three specific levels restores their regional habitat; replay never duplicates completion rewards.
- Tap, keyboard Tab/Enter, visible focus, 44px minimum targets, connector-shape plus fixed diamond/rock silhouette indicators. Safe areas, portrait 360/390, compact landscape and desktop CSS; natural page scrolling, no gesture trap. Reduced motion removes CSS travel/bounce and shortens waits.
- Undo, reset current layout, freely selectable 12-node map, continue and three-stage hint: observation, highlight a currently useful tile, one clockwise demonstration. Hints rerun a bounded solver on real current rotations, never rotate fixed tiles, and report when a route is ready to walk.
- Validated versioned local storage stores only completed level IDs and last level. Corrupt/foreign saves reset safely; read/write failures retain session play. Clear progress requires separate confirmation, focused initially on keeping progress.
- Synchronous animation lock and monotonic generation cancel stale asynchronous callbacks on reset/change-level; path traversal uses reciprocal adjacency, visited set and a tile-count cap. Mother cannot be passed without the egg.
- Solver enumerates simple compatible routes and legal orientation assignments, minimizing clockwise tap cost within the searched space, not 4^25 board assignments. 60,000-expansion hard budget; no prewritten winning flags. Level-spec routes define initial tile shapes only, not gameplay solutions.
- `.js` module extensions use existing nginx JavaScript MIME mapping; `package.json` only marks Node test module type and is excluded from deployment. No server config change needed.

## Automated evidence
`node --test fish-game/game.test.js tests/*.test.*`: 34 passing (20 existing, 14 new).
Pure engine tests cover reciprocal and broken connections, edge exit, loop termination, egg order, fixed rotations, undo/reset, save corruption, all 12 unsolved starts/actual solved traces, all three premature-goal alternatives and 192 deterministic arbitrary rotation states. Budget exhaustion is explicit.

Initial solver metrics (path tiles / clockwise taps / expansions):
1: 4/2/4; 2: 6/8/10; 3: 9/11/16; 4: 8/10/12;
5: 11/12/20; 6: 11/14/31; 7: 9/7/11; 8: 11/6/12;
9: 11/10/19; 10: 9/11/19; 11: 11/10/20; 12: 9/8/22.
These are solver measurements, not child difficulty scores or human minimum thinking steps.

Node VM DOM harness executes the actual UI module/event handlers: rotate/undo, adaptive hint cycles, successful walk, repeat reward deduplication, reload restoration, reset/change-level cancellation, premature-goal feedback, private-storage fallback, corrupt save and clear confirmation. Static contracts check controls, safe-area viewport, reduced-motion/focus/target CSS and absence of remote dependencies. Neither harness nor static CSS tests constitutes browser rendering or touchscreen acceptance.

## Browser limitation
Native managed browser status was checked, one normal start attempt timed out, and doctor still reports launchable but not running. No launch flags, sandbox policy or system services were changed. Real browser visual checks, screenshots at 360×800/390×844/844×390/desktop, iOS/Android touch, browser console/network runtime, audio playback and child playtesting remain unverified. Do not describe VM testing as real mobile testing.
