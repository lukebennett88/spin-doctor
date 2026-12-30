# spin-doctor

`spin-doctor` is a React hook that controls when a loading spinner is visible.

It waits for a delay before showing the spinner, so a load that ends during the delay never shows one. Once the spinner appears, it stays visible for a minimum time. Without that minimum, a load that ends just after the delay would make the spinner flash.

## Install

`spin-doctor` needs React 19.

```bash
npm install spin-doctor
```

## Show a spinner

Pass your loading state to `useSpinDoctor` and render the spinner when it returns `true`:

```tsx
import { useSpinDoctor } from 'spin-doctor';

function SaveStatus({ isSaving }: { isSaving: boolean }) {
	const showSpinner = useSpinDoctor(isSaving, { delay: 300, minDuration: 500 });
	return showSpinner ? <Spinner /> : null;
}
```

Call the hook in a component that stays mounted for the whole load. If the component remounts while `isLoading` is `true`, `delay` starts again.

The hook can return `true` for up to `minDuration` after loading ends, so use your own loading state to check whether the work is done.

## `useSpinDoctor(isLoading, options?)`

Returns `true` while the spinner should be visible.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `isLoading` | `boolean` | Required | Whether the work is in progress. |
| `options.delay` | `number` | `500` | Milliseconds to wait before the spinner appears. |
| `options.minDuration` | `number` | `200` | Minimum milliseconds that the spinner stays visible, counted from when it appears. |
| `options.showDuringHydration` | `boolean` | `true` | Whether server-rendered HTML includes the spinner when `isLoading` is already `true`. |

If loading ends during `delay`, the next load waits for the full `delay`. If loading starts again while the spinner is visible, the spinner stays visible.

The package also exports the `defaultSpinDoctorOptions` object and the `SpinDoctorOptions` type.

### Server rendering

If `isLoading` is `true` when the component renders on the server, the HTML includes the spinner and `minDuration` starts at hydration. To leave the spinner out of the HTML, set `showDuringHydration` to `false`. `delay` then starts at hydration.

A component that first renders in the browser ignores this option and waits for `delay`.

## Contribute

To run the tests or release a new version, see [the contributing guide](CONTRIBUTING.md).

## Acknowledgements

[spin-delay](https://github.com/smeijer/spin-delay) by Stephan Meijer inspired this hook.
