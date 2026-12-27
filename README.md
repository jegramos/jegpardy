# Jegpardy

A quiz board game for one host, a big screen and teams with whiteboards. Everyone
writes an answer, so several teams can score on the same card.

- Boards of up to 8 categories and 8 rows, with an optional final question
- 2 to 12 teams, a countdown, undo, and power-ups on hidden cards
- Regular and New Year themes, with sound you can mute
- Boards and the game in progress are saved in your browser. There are no accounts.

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

The game starts with sample boards. Make your own in the editor, paste rows from a
spreadsheet, or import a file that you exported earlier. To edit a board in Excel or Google Sheets,
choose “Copy for spreadsheet” in its menu, then paste it back as a new board.

This repo is public, so keep real boards in `seeds/`, which Git ignores. When you run the
game on your computer, every exported `.json` file in that folder is added once, by board
name. Back that folder up yourself.

## License

[MIT](LICENSE)
