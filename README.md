# spin-doctor

A React hook that stops loading spinners from flickering.

It waits before showing the spinner, so fast loads never show one. Once the spinner appears, it stays visible for a minimum time, so it doesn't vanish straight away.

## Installation

```bash
npm install spin-doctor
```

`spin-doctor` needs React 19.

## Usage

```tsx
import { useSpinDoctor } from 'spin-doctor';

function SaveStatus({ isSaving }: { isSaving: boolean }) {
	const showSpinner = useSpinDoctor(isSaving, { delay: 300, minDuration: 500 });
	return showSpinner ? <progress aria-label="Saving" /> : null;
}
```

The spinner can outlast the load, so use your own loading state to check whether the work is done.

## API

### `useSpinDoctor(isLoading, options?)`

Returns whether to show the spinner.

| Option | Default | Description |
| --- | --- | --- |
| `delay` | `500` | Milliseconds to wait before showing the spinner. |
| `minDuration` | `200` | Minimum milliseconds to keep the spinner visible. |
| `showDuringHydration` | `true` | Whether server-rendered HTML includes the spinner. If `false`, the delay starts at hydration. |

The package also exports `defaultSpinDoctorOptions` and the `SpinDoctorOptions` type.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Acknowledgements

Inspired by [spin-delay](https://github.com/smeijer/spin-delay) by Stephan Meijer.
