# Jegpardy

A quiz board game for one host, a big screen and teams with whiteboards. Everyone
writes an answer, so several teams can score on the same card.

The game is in development.

## Run it

You need Node 24 (see `.nvmrc`) and pnpm.

```bash
nvm use
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Checks

| Command             | What it does                               |
| ------------------- | ------------------------------------------ |
| `pnpm format:check` | Checks formatting (`pnpm format` fixes it) |
| `pnpm lint`         | Lints the code                             |
| `pnpm typecheck`    | Generates route types and runs TypeScript  |
| `pnpm test`         | Runs the tests once                        |
| `pnpm build`        | Builds for production                      |

GitHub Actions runs all five on every pull request and on pushes to `main` and `develop`.

## Question boards

This repo is public, so keep real boards in `seeds/`, which Git ignores. Back that
folder up yourself.

## License

[MIT](LICENSE)
