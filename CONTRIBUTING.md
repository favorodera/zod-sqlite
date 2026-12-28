# Contributing to Zod-SQLite

By participating, you agree to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Setup

Use the Node.js and pnpm versions set in `package.json`.

```bash
git clone https://github.com/favorodera/zod-sqlite.git
cd zod-sqlite
pnpm install
pnpm dev
```

`pnpm dev` rebuilds the package when a file changes.

## Before you open a pull request

Run the checks CI runs:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Or run all of them at once with `pnpm ready`.

- Add or update tests in `tests` when you change behavior.
- Update `README.md` when you change the public API or the generated SQL.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org). They're used to build the changelog. For example:

```text
feat: map z.record() to TEXT
fix: escape quotes in default values
```

## Pull requests

Keep each pull request focused on one change, fill in the template, and link the issue it addresses.

## Issues and questions

Search existing issues first, then use the bug report or feature request template. A bug report needs a minimal reproduction. For questions and ideas, use [GitHub Discussions](https://github.com/favorodera/zod-sqlite/discussions).
