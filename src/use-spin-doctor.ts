import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

export interface SpinDoctorOptions {
	/**
	 * The delay in milliseconds before the loading indicator is displayed.
	 *
	 * @default 500
	 */
	delay?: number;

	/**
	 * The minimum duration in milliseconds the loading indicator is displayed once visible.
	 *
	 * @default 200
	 */
	minDuration?: number;

	/**
	 * Whether to show the loading indicator immediately during SSR/hydration when `isLoading` is true.
	 *
	 * @default true
	 */
	showDuringHydration?: boolean;
}

export const defaultSpinDoctorOptions = {
	delay: 500,
	minDuration: 200,
	showDuringHydration: true,
} as const satisfies Required<SpinDoctorOptions>;

const subscribe = () => () => {};
const getClientSnapshot = () => false;
const getServerSnapshot = () => true;

function useIsHydrating() {
	return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}

function getTime() {
	return typeof performance === 'undefined' ? Date.now() : performance.now();
}

function normalizeMs(value: number) {
	return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function clearTimer(timer: { current: ReturnType<typeof setTimeout> | undefined }) {
	if (timer.current === undefined) return;

	clearTimeout(timer.current);
	timer.current = undefined;
}

/**
 * Controls the timing of a loading spinner.
 *
 * Takes an `isLoading` boolean and returns whether the spinner should be visible. It waits a configurable delay before
 * showing the spinner, so loads that finish quickly never show one, and keeps the spinner visible for a minimum
 * duration once shown, so brief loads don't flicker.
 *
 * @example
 * 	```tsx
 *  const showSpinner = useSpinDoctor(isFetching, { delay: 300, minDuration: 200 });
 *  return showSpinner ? <Spinner /> : null;
 *  ```;
 *
 * @param isLoading - Whether the async operation is in flight.
 * @param options - Timing and hydration options.
 */
export function useSpinDoctor(isLoading: boolean, options?: SpinDoctorOptions): boolean {
	const {
		delay = defaultSpinDoctorOptions.delay,
		minDuration = defaultSpinDoctorOptions.minDuration,
		showDuringHydration = defaultSpinDoctorOptions.showDuringHydration,
	} = options ?? {};

	const delayMs = normalizeMs(delay);
	const minDurationMs = normalizeMs(minDuration);
	const isHydrating = useIsHydrating();

	const [isVisible, setIsVisible] = useState(() => showDuringHydration && isHydrating && isLoading);

	const showTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const visibleSince = useRef<number | undefined>(undefined);

	useEffect(() => {
		if (isVisible) {
			visibleSince.current ??= getTime();
			return;
		}

		visibleSince.current = undefined;
	}, [isVisible]);

	useEffect(() => {
		clearTimer(showTimer);

		if (!isLoading || isVisible) return;

		showTimer.current = setTimeout(
			() => {
				setIsVisible(true);
			},
			showDuringHydration && isHydrating ? 0 : delayMs,
		);

		return () => clearTimer(showTimer);
	}, [delayMs, isHydrating, isLoading, isVisible, showDuringHydration]);

	useEffect(() => {
		clearTimer(hideTimer);

		if (isLoading || !isVisible) return;

		const startedAt = visibleSince.current ?? getTime();
		visibleSince.current = startedAt;

		const elapsed = getTime() - startedAt;
		const remaining = Math.max(0, minDurationMs - elapsed);

		hideTimer.current = setTimeout(() => {
			setIsVisible(false);
		}, remaining);

		return () => clearTimer(hideTimer);
	}, [isLoading, isVisible, minDurationMs]);

	return isVisible;
}
