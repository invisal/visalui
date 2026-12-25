# Design system

- `packages/design`: the components and theme, published as `@visaldb/design`
- `apps/examples`: full layouts at `/database` and `/email`, and every component at `/components`.
  Each has its own page, such as `/components/button`, made from the files in `src/docs/button`

```sh
pnpm install
pnpm dev     # the examples
pnpm build   # everything
```

To publish, raise the version in `packages/design/package.json`, then run
`pnpm publish` in that folder.
