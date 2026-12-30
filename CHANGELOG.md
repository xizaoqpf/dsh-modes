# Changelog

Earlier versions are in the git history and the version tags (`v0.4.0` to `v0.9.1`).

## Unreleased

- Relicensed this fork from MIT to a modified MITNC-1.1 (MIT + No Capture License, based on the-shop/mitnc via xizaoqpf/mitnc, adding a named exclusion for Anthropic, Inc.); the original code by xiaohai-78 remains under the MIT License, as preserved in NOTICE.

## 1.0.0 (2026-12-27)

- Adds support for DSH `0.3.0`: the settings page no longer fails on hosts where the tool registry dropped `schemas()` — tools and the skill tool are read from `getAll()`, while older hosts keep using `schemas()`. PTC modes keep their skill tool detected from the composed rows.
- Adds support for DSH `0.4.0-rc.1`: the preset mount's resolution base no longer covers bare package names installed in the profile, so the rows of this plugin's own modules are now imported as file URLs and load on every host. On start, rows an earlier install saved under their bare names, or at another path, are rewritten to the current file URL.

## 0.9.2 (2026-11-03)

- An upgrade from the page now ends as failed when DSH's plugin manager gives an answer it cannot read; before, that left a promise rejection unhandled, which ends DSH.
