# spin-doctor

`spin-doctor` is a React hook that controls when a loading spinner is visible.

The hook waits for a delay before it shows the spinner. If loading ends during the delay, the spinner never appears. After the spinner appears, the hook keeps it visible for a minimum time. Without that minimum, a load that ends just after the delay makes the spinner flash.

## Install

`spin-doctor` needs React 19.

```bash
npm install spin-doctor
```

## Show a spinner

Pass your loading state to `useSpinDoctor`, and render the spinner when the hook returns `true`:

```tsx
import { useSpinDoctor } from 'spin-doctor';

function SaveStatus({ isSaving }: { isSaving: boolean }) {
	const showSpinner = useSpinDoctor(isSaving, { delay: 300, minDuration: 500 });
	return showSpinner ? <Spinner /> : null;
}
```

Call the hook in a component that stays mounted for the whole load. If the component remounts while `isLoading` is `true`, `delay` starts again.

To check whether the work is done, read your own loading state. The hook can return `true` for up to `minDuration` after loading ends.

## `useSpinDoctor(isLoading, options?)`

The hook returns `true` while the spinner should be visible, and `false` otherwise.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `isLoading` | `boolean` | Required | Whether the work is in progress. |
| `options.delay` | `number` | `500` | Milliseconds to wait before the spinner appears. |
| `options.minDuration` | `number` | `200` | Minimum milliseconds that the spinner stays visible, counted from when it appears. |
| `options.showDuringHydration` | `boolean` | `true` | Whether server-rendered HTML includes the spinner when `isLoading` is already `true`. |

If loading ends during `delay`, the next load waits for the full `delay`. If loading starts again while the spinner is visible, the spinner stays visible.

The package also exports the `defaultSpinDoctorOptions` object and the `SpinDoctorOptions` type.

### Server rendering

When `isLoading` is `true` on the server, `showDuringHydration` controls the first render:

| `showDuringHydration` | Server-rendered HTML | Timing                             |
| --------------------- | -------------------- | ---------------------------------- |
| `true`                | Includes the spinner | `minDuration` starts at hydration. |
| `false`               | Has no spinner       | `delay` starts at hydration.       |

A component that first renders in the browser ignores this option and waits for `delay`.

## Contribute

To run the tests or release a new version, see [the contributing guide](CONTRIBUTING.md).

## Acknowledgements

[spin-delay](https://github.com/smeijer/spin-delay) by Stephan Meijer inspired this hook.
