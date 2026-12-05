# Agent instructions

## No AI attribution

- Never mention Claude, Anthropic or any other AI tool or model in commit messages, pull request titles or descriptions, or code comments.
- No `Co-Authored-By` trailers for an AI, no `Claude-Session` lines, no "Generated with ..." lines.
- Exception: code that calls the Claude API (`src/app/api/ai/route.ts`) may name it where the code needs to, such as identifiers, env vars, model IDs and API URLs. Don't add comments about it.
- `.githooks/commit-msg` rejects commit messages that break this rule. Run `pnpm install` (or `git config core.hooksPath .githooks`) to turn it on. Never bypass it with `--no-verify`.
