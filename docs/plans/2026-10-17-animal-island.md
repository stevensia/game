# Animal Island Implementation Plan
> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
**Goal:** Ship twelve tap-to-rotate dinosaur bridge puzzles, without changing the two existing games.
**Architecture:** Native ES modules: pure deterministic engine, explicit level data, SVG scene and accessible button overlay. A bounded path/orientation solver searches simple routes, not 4^25 board states; hints adapt to the current rotations.
**Tech Stack:** HTML, CSS, JavaScript, node:test; no dependencies.

## Approved design brief and age-fit assessment
Organic picture-book expedition: teal river, warm wooden bridges, hand-drawn green dinosaur and mother, eggs and restoring island habitats. Large tap targets, no dragging, timer, lives or reading-heavy rules. Twelve different 4×4/5×5 maps: two tutorials, four route planning, three fixed-rock detours, three egg-before-mother choices. Route topology and reversible rotation allow observation and 2–4-step planning; this is an intended difficulty progression, not a scientifically validated age/IQ claim. Child playtesting remains necessary.

## Execution
1. Add failing pure-engine tests for reciprocal connections, boundaries, loops, premature goal, egg, immutable tiles, undo/reset, save validation and twelve independent solver results. Run red.
2. Implement engine and explicit level specifications. Solver enumerates legal simple tile paths with required incoming/outgoing orientations and a strict expansion budget; report exact solution rotation costs. Run green.
3. Build responsive SVG river/island scene and button-based tiles, token-cancelled dinosaur travel, optional synthesized audio, undo/reset, adaptive three-stage hints, level map, local progress and habitat rewards. Add UI contract tests (not browser tests).
4. Run old and new tests, inspect code, validate live files against source. Commit only owned changes, no push.
5. Atomic release via existing /var/www/lishengms-games/current symlink, runtime allowlist only; public HTTPS/MIME/hash/404 checks. Record rollback and honest browser limitations.
