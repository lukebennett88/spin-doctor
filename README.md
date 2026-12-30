# spin-doctor

`spin-doctor` is a React hook that controls when a loading spinner is visible.

## Quick start

`spin-doctor` needs React 19.

```bash
npm install spin-doctor
```

Pass your loading state to [`useSpinDoctor`](#usespindoctor) and render the spinner when it returns `true`:

```tsx
import { useSpinDoctor } from 'spin-doctor';

export function SaveStatus({ isSaving }: { isSaving: boolean }) {
	const showSpinner = useSpinDoctor(isSaving);
	return showSpinner ? <progress aria-label="Saving" /> : null;
}
```

To change the timing, pass [options](#spindoctoroptions). To see what the timing does, read [how it works](#how-it-works).

## How it works

### Spinner flicker

The simplest loading state shows a spinner for as long as the work runs:

```tsx
export function SaveStatus({ isSaving }: { isSaving: boolean }) {
	return isSaving ? <progress aria-label="Saving" /> : null;
}
```

If a save takes 50 milliseconds, the spinner appears and disappears within 50 milliseconds, and the page flickers. [`useSpinDoctor`](#usespindoctor) prevents this with a delay and a minimum duration.

### Delay

A fast load doesn't need a spinner. The hook waits for the **delay** before it shows one, so a load that ends during the delay never shows a spinner. The next load waits for the full delay again.

The delay also starts again if the component remounts. Call the hook in a component that stays mounted for the whole load.

### Minimum duration

The delay can't prevent every flicker. With a delay of 500 milliseconds, a load that takes 510 milliseconds would show the spinner for only 10. The **minimum duration** keeps the spinner visible for longer, counted from when it appears.

This means that the spinner can outlast the load. Use your own loading state to check whether the work is done, as `disabled` does here:

```tsx
import { useSpinDoctor } from 'spin-doctor';

export function SaveButton({ isSaving, onSave }: { isSaving: boolean; onSave: () => void }) {
	const showSpinner = useSpinDoctor(isSaving);
	return (
		<button
			disabled={isSaving}
			onClick={onSave}
			type="button"
		>
			{showSpinner ? <progress aria-label="Saving" /> : 'Save'}
		</button>
	);
}
```

If loading starts again while the spinner is visible, the spinner stays visible.

### Server rendering

A server can send a page before its data has loaded. The [delay](#delay) can't run on the server, so waiting for it would leave the spinner out of the HTML. If the component is already loading when the server renders it, the hook skips the delay and includes the spinner. The [minimum duration](#minimum-duration) then starts at hydration.

You can turn this off with [`showDuringHydration`](#spindoctoroptions). The HTML then has no spinner, and the delay starts at hydration.

A component that first renders in the browser always waits for the delay.

## Reference

### `useSpinDoctor`

```ts
declare function useSpinDoctor(isLoading: boolean, options?: SpinDoctorOptions): boolean;
```

Returns whether to show the spinner. `isLoading` is whether the work is in progress, and `options` is a [`SpinDoctorOptions`](#spindoctoroptions) object. See [how it works](#how-it-works).

### `SpinDoctorOptions`

```ts
interface SpinDoctorOptions {
	delay?: number;
	minDuration?: number;
	showDuringHydration?: boolean;
}
```

| Option | Default | Description |
| --- | --- | --- |
| `delay` | `500` | The [delay](#delay) before the spinner appears, in milliseconds. |
| `minDuration` | `200` | The [minimum duration](#minimum-duration) that the spinner stays visible, in milliseconds. |
| `showDuringHydration` | `true` | Whether [server-rendered HTML](#server-rendering) includes the spinner. |

A negative time or `NaN` counts as `0`. A time above `2 ** 31 - 1` milliseconds, including `Infinity`, is capped at that value, which is about 24.8 days.

### `defaultSpinDoctorOptions`

```ts
declare const defaultSpinDoctorOptions: {
	readonly delay: 500;
	readonly minDuration: 200;
	readonly showDuringHydration: true;
};
```

The value that [`useSpinDoctor`](#usespindoctor) uses for each option you omit. Use it to build on a default, such as doubling the [delay](#delay).

## Contribute

To run the tests or release a new version, see [the contributing guide](CONTRIBUTING.md).

## Acknowledgements

[spin-delay](https://github.com/smeijer/spin-delay) by Stephan Meijer inspired this hook.
