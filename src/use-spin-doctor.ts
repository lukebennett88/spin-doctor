import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

export interface SpinDoctorOptions {
	/**
	 * Milliseconds to wait before the spinner appears. A load that ends sooner never shows the spinner.
	 *
	 * @default 500
	 */
	delay?: number;

	/**
	 * Minimum milliseconds that the spinner stays visible, counted from when it appears.
	 *
	 * @default 200
	 */
	minDuration?: number;

	/**
	 * Whether server-rendered HTML includes the spinner when `isLoading` is already `true`. If `false`, the HTML has no
	 * spinner, and `delay` starts at hydration.
	 *
	 * @default true
	 */
	showDuringHydration?: boolean;
}

/** The value that `useSpinDoctor` uses for each option you omit. */
export const defaultSpinDoctorOptions = {
	delay: 500,
	minDuration: 200,
	showDuringHydration: true,
} as const satisfies Required<SpinDoctorOptions>;

/**
 * Controls when a loading spinner is visible.
 *
 * The spinner appears when loading has lasted for `delay`. It hides when loading has ended and the spinner has been
 * visible for `minDuration`. If loading starts again while the spinner is visible, the spinner stays visible.
 *
 * @example
 * 	const showSpinner = useSpinDoctor(isLoading, { delay: 300 });
 * 	return showSpinner ? <Spinner /> : null;
 *
 * @param isLoading - Whether the work is in progress.
 * @param options - The timing and server rendering options.
 * @returns Whether to show the spinner. The value can stay `true` for up to `minDuration` after loading ends.
 */
export function useSpinDoctor(isLoading: boolean, options?: SpinDoctorOptions): boolean {
	const {
		delay = defaultSpinDoctorOptions.delay,
		minDuration = defaultSpinDoctorOptions.minDuration,
		showDuringHydration = defaultSpinDoctorOptions.showDuringHydration,
	} = options ?? {};

	const isHydrating = useIsHydrating();
	const [isVisible, setIsVisible] = useState(isLoading && isHydrating && showDuringHydration);
	const visibleSinceRef = useRef<number | undefined>(undefined);

	useEffect(() => {
		if (!isLoading || isVisible) return;

		const timer = setTimeout(() => setIsVisible(true), toTimeout(delay));
		return () => clearTimeout(timer);
	}, [delay, isLoading, isVisible]);

	useEffect(() => {
		if (!isVisible) {
			visibleSinceRef.current = undefined;
			return;
		}

		// This effect runs again when `isLoading` changes. Keep the time from the first run.
		visibleSinceRef.current ??= performance.now();
		if (isLoading) return;

		const visibleFor = performance.now() - visibleSinceRef.current;
		const timer = setTimeout(() => setIsVisible(false), toTimeout(minDuration - visibleFor));
		return () => clearTimeout(timer);
	}, [isLoading, isVisible, minDuration]);

	return isVisible;
}

const subscribe = () => () => {};
const getClientSnapshot = () => false;
const getServerSnapshot = () => true;

/** Returns `true` on the server and during hydration, the only times that React reads the server snapshot. */
function useIsHydrating() {
	return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}

/** The longest timeout that `setTimeout` supports, about 24.8 days. A longer timeout fires immediately. */
const MAX_TIMEOUT = 2 ** 31 - 1;

function toTimeout(ms: number) {
	return Number.isNaN(ms) ? 0 : Math.min(Math.max(ms, 0), MAX_TIMEOUT);
}
