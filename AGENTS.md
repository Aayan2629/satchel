# Agent instructions

## No AI attribution

- Never mention Claude, Anthropic or any other AI tool or model in commit messages, pull request titles or descriptions, or code comments.
- No `Co-Authored-By` trailers for an AI, no `Claude-Session` lines, no "Generated with ..." lines.
- Exception: code that calls the Claude API (`src/app/api/ai/route.ts`) may name it where the code needs to, such as identifiers, env vars, model IDs and API URLs. Don't add comments about it.
- `.githooks/commit-msg` rejects commit messages that break this rule. Run `pnpm install` (or `git config core.hooksPath .githooks`) to turn it on. Never bypass it with `--no-verify`.

## Branches

- Do each change in its own git worktree under `.worktree/` in the repo root (`git worktree add .worktree/<branch> -b <branch>`), not in the main checkout. Run `pnpm install` in a new worktree before building or starting a dev server there. `.worktree/` is git-ignored.
- Once work is merged, delete its branch locally (`git branch -d <branch>`) and on the remote (`git push origin --delete <branch>`), then run `git fetch --prune` to drop stale remote-tracking refs.
- Only delete branches that are merged or that you created and no longer need. Never delete `main` or someone else's unmerged branch.
- After each change: commit, push the branch, open a PR, merge it, then sync local `main` (`git pull --ff-only` in the main checkout), remove the worktree (`git worktree remove .worktree/<branch>`) and clean up the branch as above.
