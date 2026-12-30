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

1. On a branch, run `pnpm release`. The command updates the version in `package.json` and commits the change.
2. Open a pull request and merge it into `main`.

The [release workflow](.github/workflows/release.yml) runs on every push to `main`. If the version has no `v<version>` tag, the workflow does these steps:

1. It publishes the package to npm.
2. It pushes the tag.
3. It creates a GitHub release, with notes that GitHub generates from the merged pull requests.

If the version already has a tag, the workflow publishes nothing.

If npm rejects the publish, the workflow adds no tag. Fix the cause, then re-run the failed workflow.

## Set up npm publishing

The release workflow uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/), so the repository stores no npm token. Each run gets a short-lived credential from npm, and npm adds a [provenance statement](https://docs.npmjs.com/generating-provenance-statements/) to the package.

Do this setup once:

1. If the package is not on npm yet, run `npm login` and then `pnpm publish` on your machine. npm needs the package to exist before you can add a trusted publisher.
2. On npmjs.com, open the package and go to **Settings**.
3. Under **Trusted Publisher**, select **GitHub Actions**.
4. Enter these values exactly. They are case-sensitive.
   - **Organization or user**: `lukebennett88`
   - **Repository**: `spin-doctor`
   - **Workflow filename**: `release.yml`
   - **Environment**: leave blank
