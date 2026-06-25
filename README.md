# spin-doctor

A React hook that controls the timing of a loading spinner.

`useSpinDoctor` takes an `isLoading` boolean and returns whether the spinner should be visible. It waits a configurable delay before showing the spinner, so loads that finish quickly never show one, and keeps the spinner visible for a minimum duration once shown, so brief loads don't flicker.

## Installation

```bash
npm install spin-doctor
```

## Usage

```tsx
import { useSpinDoctor } from 'spin-doctor';

function Page() {
	const showSpinner = useSpinDoctor(isFetching, { delay: 300, minDuration: 200 });
	return showSpinner ? <Spinner /> : null;
}
```

## API

### `useSpinDoctor(isLoading, options?)`

| Param                         | Type      | Default | Description                                               |
| ----------------------------- | --------- | ------- | --------------------------------------------------------- |
| `isLoading`                   | `boolean` | —       | Whether the async operation is in flight                  |
| `options.delay`               | `number`  | `500`   | Milliseconds to wait before showing the spinner           |
| `options.minDuration`         | `number`  | `200`   | Minimum milliseconds the spinner stays visible once shown |
| `options.showDuringHydration` | `boolean` | `true`  | Show spinner immediately during SSR/hydration             |

Returns: `boolean`

## Development

- Install dependencies: `vp install`
- Run checks: `vp check`
- Run tests: `vp test`
- Build: `vp pack`

## Release

Releases are cut by merging a version bump into `main`:

1. On a branch, run `pnpm release`. `bumpp` bumps the version in `package.json` and commits it (it does not tag or push).
2. Open a PR and merge it into `main`.
3. On every push to `main`, the [release workflow](.github/workflows/release.yml) checks whether the current version has been released. If it hasn't, it publishes to npm, tags `v<version>`, and creates a GitHub release whose notes are auto-generated from the merged PRs. Merges that don't change the version (docs, refactors) are skipped.

### Setup

Publishing uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) (OIDC), so there is **no long-lived `NPM_TOKEN` secret**. Each release authenticates with a short-lived, per-run credential, and npm generates [provenance attestations](https://docs.npmjs.com/generating-provenance-statements/) automatically. `GITHUB_TOKEN` is provided by GitHub Actions; no secrets need configuring.

One-time setup:

1. **Bootstrap the first publish locally.** Trusted publishing can't be configured until the package exists on npm, so publish once from your machine: `npm login`, then `pnpm publish`.
2. **Configure the trusted publisher** at `npmjs.com` → the package → **Settings → Trusted Publisher → GitHub Actions**. The fields are case-sensitive and must match exactly:
   - Organization or user: `lukebennett88`
   - Repository: `spin-doctor`
   - Workflow filename: `release.yml`
   - Environment: _(leave blank)_

After that, every version bump merged to `main` publishes from CI with no token to rotate or leak.

## Acknowledgements

Inspired by [spin-delay](https://github.com/smeijer/spin-delay) by Stephan Meijer.
