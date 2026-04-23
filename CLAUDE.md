# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

BitBot — a VS Code extension that converts between digital storage units (bits, bytes, and their binary/decimal prefixed variants). The extension registers one command (`bitbot.convert`) that walks the user through a sequential dialog: pick from unit → enter value → pick to unit → display result.

## Commands

```
npm install          # Install dependencies
npm run compile      # Build (tsc)
npm run watch        # Watch mode for development
npm test             # Run tests (vitest)
npm run coverage     # Run tests with coverage
npm run build        # Build VSIX package
```

Debug: open this folder in VS Code and press **F5** (launches Extension Development Host via `.vscode/launch.json`).

## Architecture

```
src/
├── extension.ts     # Entry point — registers the single command, orchestrates the dialog flow
├── converter.ts     # Unit definitions (UNITS array), convert() function, parseUnit() auto-detection
├── formatter.ts     # formatNumber() — smart formatting with sci notation for extreme values
└── ui.ts            # showUnitQuickPick() and showValueInput() — VS Code UI primitives
```

Key design decisions:
- **Base-unit conversion**: All 20 units convert via bits as the intermediate. `convert(value, from, to)` = `value * from.toBits / to.toBits`. Adding a new unit is just one entry in the UNITS array.
- **parseUnit()**: Regex-based auto-detection of `"128kB"`-style input. Captures the separator (space or none) to preserve it in output.
- **Output unit**: Only appended when the input had a unit. Preserves the input's spacing style.
- **No external dependencies** beyond `@types/vscode`, `@types/node`, `typescript`, and `vitest` (dev).

## Testing

Always use TDD: write failing tests first, verify they fail, then implement. All new code must achieve 100% statement coverage. Run `npm run coverage` before considering work done.

## Git

Use semantic commit messages (`feat:`, `fix:`, `refactor:`, etc.). No co-authorship lines. Stage files explicitly (never `git add -A`).

## Release

1. Check that no tag for the target version already exists (`git tag -l v<major>.<minor>.<patch>`).
2. Check that no CHANGELOG entry for the target version already exists.
3. Update `CHANGELOG.md` with a new section for the version being released.
4. Bump the version in `package.json`.
5. Commit both files together.
6. Create a tag: `git tag v<major>.<minor>.<patch>`.
7. Run `npm run build` to produce the updated VSIX.
8. Push commits and tags before publishing to the Marketplace.

**Never run the release flow twice** — always verify the tag and CHANGELOG don't already exist before proceeding.
