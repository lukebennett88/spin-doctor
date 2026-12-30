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
import type { ReactNode } from 'react';
import { useSpinDoctor } from 'spin-doctor';

import { Spinner } from './spinner';

interface ButtonProps {
	children: ReactNode;
	isPending: boolean;
	onClick: () => void;
}

export function Button({ children, isPending, onClick }: ButtonProps) {
	const showSpinner = useSpinDoctor(isPending, { delay: 300, minDuration: 500 });

	return (
		<button
			disabled={isPending}
			onClick={onClick}
		>
			{showSpinner && <Spinner />}
			{children}
		</button>
	);
}
```

The spinner can stay visible after the work is done, so the button is disabled by `isPending`, not `showSpinner`.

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
