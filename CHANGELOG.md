# Changelog

Earlier versions are in the git history and the version tags (`v0.4.0` to `v0.9.1`).

## 1.0.0 (2026-12-27)

- Adds support for DSH `0.3.0`: the settings page no longer fails on hosts where the tool registry dropped `schemas()` — tools and the skill tool are read from `getAll()`, while older hosts keep using `schemas()`. PTC modes keep their skill tool detected from the composed rows.

## 0.9.2 (2026-11-03)

- An upgrade from the page now ends as failed when DSH's plugin manager gives an answer it cannot read; before, that left a promise rejection unhandled, which ends DSH.
