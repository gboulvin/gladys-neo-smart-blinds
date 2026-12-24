# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-14

### Added

- First version of the Neo Smart Blinds integration, created from the Gladys JavaScript template.
- Blinds and shutters driven locally through the Neo Smart Controller HTTP API: open, close, stop and position (shutter state and position features).
- Scene trigger `controller_connection_changed`, scene actions `control_blind` and `set_blind_position`, dashboard widget `blinds_overview`, and a "Test the connection" button.
- Manifest texts, documentation and messages in English, French, German and Spanish.

### Removed

- The template demo devices, weather driver, and their manifest entries and tests.

[Unreleased]: https://github.com/gboulvin/gladys-neo-smart-blinds/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-neo-smart-blinds/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-neo-smart-blinds/releases/tag/v1.1.0
