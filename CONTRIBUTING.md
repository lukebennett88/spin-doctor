# Contribute to spin-doctor

This project uses [Vite+](https://viteplus.dev/guide/), which provides the `vp` command.

## Set up the project

1. Run `vp install` to install the dependencies.
2. Run `vp exec playwright install chromium` to install the browser that runs the tests.

## Check a change

Run these commands before you open a pull request:

- `vp check` checks formatting, lint rules, and types.
- `vp test` runs the tests.
- `vp pack` builds the package.

To try the hook in Storybook, run `vp run dev:storybook`.

## Release a version

1. On a branch, run `pnpm release`. It updates the version in `package.json` and commits the change.
2. Open a pull request and merge it into `main`.

The [release workflow](.github/workflows/release.yml) runs on every push to `main`. If the version doesn't have a `v<version>` tag yet, the workflow publishes the package to npm, pushes the tag, and creates a GitHub release with notes generated from the merged pull requests. If the tag already exists, it publishes nothing.

A failed publish adds no tag, so you can fix the cause and re-run the workflow.

## Set up npm publishing

The release workflow uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/), so the repository stores no npm token. To set it up, open the package's **Settings** on npmjs.com and select **GitHub Actions** under **Trusted Publisher**. Enter these values exactly, because they're case-sensitive:

- **Organization or user**: `lukebennett88`
- **Repository**: `spin-doctor`
- **Workflow filename**: `release.yml`
- **Environment**: leave blank
