import { defineConfig } from 'relizy'

export default defineConfig({
  includeDepsCommits: true,
  projectName: 'zod-sqlite',
  publish: {
    access: 'public',
    buildCmd: 'pnpm build',
    packageManager: 'pnpm',
    registry: 'https://registry.npmjs.org',
  },
  templates: {
    changelogTitle: '{{newVersion}} [{{date}}]',
    emptyChangelogContent: 'No relevant changes since last release',
  },
  types: {
    build: false,
    chore: { semver: 'patch', title: 'Chores' },
    ci: false,
    docs: { semver: 'patch', title: 'Documentation' },
    feat: { semver: 'patch', title: 'Features' },
    fix: { semver: 'patch', title: 'Bug Fixes' },
    perf: { semver: 'patch', title: 'Performance' },
    refactor: { semver: 'patch', title: 'Refactors' },
    styles: false,
    test: false,
  },
})
