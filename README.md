<div align="center">
  <h1>Zod-SQLite</h1>
  <p>Generate type-safe SQLite table schemas from Zod validation schemas.</p>
  <p>
    <a href="https://github.com/favorodera/zod-sqlite/stargazers"><img src="https://img.shields.io/github/stars/favorodera/zod-sqlite.svg?style=plastic&label=Stars&color=blue" alt="GitHub Stars"></a>
    <a href="https://npmx.dev/package/zod-sqlite"><img src="https://img.shields.io/npm/dm/zod-sqlite.svg?style=plastic&label=NPM%20Downloads&color=blue" alt="NPM Downloads"></a>
    <a href="https://npmx.dev/package/zod-sqlite"><img src="https://img.shields.io/npm/v/zod-sqlite.svg?style=plastic&label=Version&color=blue" alt="NPM Version"></a>
  </p>
</div>

Define each column once with a Zod schema. `createTable` returns the `CREATE TABLE` and `CREATE INDEX` statements, and a Zod object schema with inferred TypeScript types.

## Installation

```sh
pnpm add zod-sqlite zod
```

## Usage

```ts
import { z } from 'zod'
import { createTable } from 'zod-sqlite'

const posts = createTable({
  columns: [
    { name: 'id', schema: z.int() },
    { name: 'slug', schema: z.string().max(80), unique: true },
    { name: 'status', schema: z.enum([ 'draft', 'published' ]).default('draft') },
    { name: 'published_at', schema: z.iso.datetime().nullable() },
    {
      name: 'author_id',
      references: { column: 'id', onDelete: 'CASCADE', table: 'users' },
      schema: z.int(),
    },
  ],
  indexes: [
    { columns: [ 'author_id' ], name: 'idx_posts_author' },
    { columns: [ 'published_at' ], name: 'idx_posts_published', where: 'status = \'published\'' },
  ],
  name: 'posts',
  primaryKeys: [ 'id' ],
})
```

`posts.table` is the `CREATE TABLE` statement, and `posts.indexes` is an array with one statement per index:

```sql
CREATE TABLE posts (
  id INTEGER NOT NULL,
  slug TEXT NOT NULL UNIQUE CHECK(length(slug) <= 80),
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
  published_at DATETIME,
  author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (id)
);

CREATE INDEX idx_posts_author ON posts (author_id);
CREATE INDEX idx_posts_published ON posts (published_at) WHERE status = 'published';
```

`posts.schema` validates data and gives you the row type:

```ts
type Post = z.infer<typeof posts.schema>

const result = posts.schema.safeParse(input)
```

**Foreign keys:** SQLite ignores foreign keys unless they're enabled for the connection. Some drivers do this for you. Otherwise, run `PRAGMA foreign_keys = ON` each time you connect.

## Options

### Table

| Option | Description |
| --- | --- |
| `name` | Table name. |
| `columns` | Column definitions, in order. |
| `primaryKeys` | Names of the primary key columns. Pass more than one for a composite key. |
| `indexes` | Optional. Index definitions. |

### Column

| Option | Description |
| --- | --- |
| `name` | Column name. |
| `schema` | Zod schema that sets the type, nullability, default, and checks. |
| `unique` | Optional. Adds `UNIQUE`. |
| `references` | Optional. Foreign key: `table`, `column`, and optional `onDelete` and `onUpdate` actions. |

The actions are `CASCADE`, `RESTRICT`, `SET NULL`, `SET DEFAULT`, and `NO ACTION`.

### Index

| Option | Description |
| --- | --- |
| `name` | Index name. |
| `columns` | Indexed columns, in order. |
| `unique` | Optional. Creates a `UNIQUE` index. |
| `where` | Optional. SQL condition for a partial index. |

**Raw SQL:** Names and `where` conditions go into the SQL as written. Don't build them from user input.

## Type mapping

| Zod schema | Column type |
| --- | --- |
| `z.string()`, string formats such as `z.email()`, `z.enum()`, `z.literal()` | `TEXT` |
| `z.array()`, `z.object()`, and any type not listed here | `TEXT` |
| `z.int()`, `z.int32()`, `z.uint32()` | `INTEGER` |
| `z.number()`, including `z.number().int()` | `REAL` |
| `z.float32()`, `z.float64()` | `FLOAT` |
| `z.bigint()` | `BIGINT` |
| `z.boolean()` | `BOOLEAN` |
| `z.date()`, `z.iso.date()` | `DATE` |
| `z.iso.datetime()` | `DATETIME` |
| `z.iso.duration()` | `INTEGER` |
| `z.file()` | `BLOB` |

## Constraints

| Zod schema | SQL |
| --- | --- |
| Any schema without `.optional()` or `.nullable()` | `NOT NULL` |
| `.default(value)` | `DEFAULT value` |
| `z.enum(['a', 'b'])`, or a union of literals | `CHECK(column IN ('a', 'b'))` |
| `z.literal('a')` | `CHECK(column = 'a')` |
| `.min(1).max(5)` on a number | `CHECK(column >= 1 AND column <= 5)` |
| `.min(1).max(5)` on a string | `CHECK(length(column) >= 1 AND length(column) <= 5)` |
| `.length(5)` on a string | `CHECK(length(column) = 5)` |

Other rules, such as `.regex()`, `.refine()`, and the format of `z.email()`, run only in Zod.

## Limitations

- **Exclusive bounds:** `.gt()`, `.lt()`, `.positive()`, and `.negative()` become `>=` or `<=` in SQL. Zod still applies the exact bound.
- **Defaults:** The value is fixed when `createTable` runs, so `.default(new Date())` isn't the insert time. Defaults on `z.date()`, `z.array()`, and `z.object()` don't produce usable SQL values.
- **Conversion:** `schema` validates application values, not raw rows. Convert dates, booleans, arrays, and objects yourself when you write and read them. For dates, `z.iso.datetime()` validates the string that SQLite stores.
- **Composite foreign keys:** `references` covers one column. SQLite can't add a foreign key to an existing table, so write that `CREATE TABLE` statement by hand.
- **Migrations:** Zod-SQLite creates tables. It doesn't track changes or generate `ALTER TABLE` statements.

## Development

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development and contribution guidelines.

## License

[MIT](./LICENSE) © [Favour Emeka](https://github.com/favorodera)
