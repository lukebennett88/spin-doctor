import { act } from 'react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import { renderHook } from 'vitest-browser-react';

import { useSpinDoctor } from './use-spin-doctor.ts';

async function advanceTimersByTime(ms: number) {
	// `vitest-browser-react` enables `IS_REACT_ACT_ENVIRONMENT` only while its own `act`
	// runs and resets it to `false` afterwards. React's raw `act` (used here to flush fake
	// timers) doesn't manage that flag, so without setting it React logs "the current testing
	// environment is not configured to support act(...)" on every call.
	const previous = globalThis.IS_REACT_ACT_ENVIRONMENT;
	globalThis.IS_REACT_ACT_ENVIRONMENT = true;
	try {
		await act(async () => {
			await vi.advanceTimersByTimeAsync(ms);
		});
	} finally {
		globalThis.IS_REACT_ACT_ENVIRONMENT = previous;
	}
}

afterEach(() => {
	vi.clearAllTimers();
	vi.useRealTimers();
});

it('does not show spinner when not loading', async () => {
	const { result } = await renderHook(() => {
		return useSpinDoctor(false);
	});

	expect(result.current).toBe(false);
});

it('does not show spinner immediately on a client-only render even with SSR enabled', async () => {
	vi.useFakeTimers();

	const { result } = await renderHook(() => {
		return useSpinDoctor(true);
	});

	expect(result.current).toBe(false);
});

it('shows spinner after delay', async () => {
	vi.useFakeTimers();

	const { result } = await renderHook(() => {
		return useSpinDoctor(true, { delay: 100, minDuration: 200, showDuringHydration: false });
	});

	expect(result.current).toBe(false);

	await advanceTimersByTime(99);
	expect(result.current).toBe(false);

	await advanceTimersByTime(1);
	expect(result.current).toBe(true);
});

it('keeps spinner visible if loading resumes while minDuration is draining', async () => {
	vi.useFakeTimers();

	const isLoading = { current: true };

	const { result, rerender } = await renderHook(() => {
		return useSpinDoctor(isLoading.current, { delay: 100, minDuration: 500, showDuringHydration: false });
	});

	await advanceTimersByTime(100);
	expect(result.current).toBe(true);

	isLoading.current = false;
	await rerender();

	await advanceTimersByTime(200);
	expect(result.current).toBe(true);

	isLoading.current = true;
	await rerender();

	await advanceTimersByTime(1_000);
	expect(result.current).toBe(true);
});

it('does not show spinner if loading stops before delay finishes', async () => {
	vi.useFakeTimers();

	const isLoading = { current: true };

	const { result, rerender } = await renderHook(() => {
		return useSpinDoctor(isLoading.current, { delay: 100, minDuration: 200, showDuringHydration: false });
	});

	expect(result.current).toBe(false);

	await advanceTimersByTime(99);
	expect(result.current).toBe(false);

	isLoading.current = false;
	await rerender();

	await advanceTimersByTime(1);
	expect(result.current).toBe(false);

	await advanceTimersByTime(1_000);
	expect(result.current).toBe(false);
});

it('shows the spinner on the next tick when delay is 0', async () => {
	vi.useFakeTimers();

	const { result } = await renderHook(() => {
		return useSpinDoctor(true, { delay: 0, minDuration: 0, showDuringHydration: false });
	});

	expect(result.current).toBe(false);

	await advanceTimersByTime(0);
	expect(result.current).toBe(true);
});

it('keeps spinner visible while still loading', async () => {
	vi.useFakeTimers();

	const { result } = await renderHook(() => {
		return useSpinDoctor(true, { delay: 100, minDuration: 200, showDuringHydration: false });
	});

	await advanceTimersByTime(100);
	expect(result.current).toBe(true);

	await advanceTimersByTime(1_000);
	expect(result.current).toBe(true);
});

it('keeps spinner visible for minDuration after it appears', async () => {
	vi.useFakeTimers();

	const isLoading = { current: true };

	const { result, rerender } = await renderHook(() => {
		return useSpinDoctor(isLoading.current, { delay: 100, minDuration: 300, showDuringHydration: false });
	});

	await advanceTimersByTime(100);
	expect(result.current).toBe(true);

	isLoading.current = false;
	await rerender();

	await advanceTimersByTime(299);
	expect(result.current).toBe(true);

	await advanceTimersByTime(1);
	expect(result.current).toBe(false);
});

it('shows the spinner again on a new load after a full hide cycle', async () => {
	vi.useFakeTimers();

	const isLoading = { current: true };

	const { result, rerender } = await renderHook(() => {
		return useSpinDoctor(isLoading.current, { delay: 100, minDuration: 200, showDuringHydration: false });
	});

	await advanceTimersByTime(100);
	expect(result.current).toBe(true);

	isLoading.current = false;
	await rerender();

	await advanceTimersByTime(200);
	expect(result.current).toBe(false);

	isLoading.current = true;
	await rerender();

	await advanceTimersByTime(100);
	expect(result.current).toBe(true);
});

it('hides the spinner on the next tick when minDuration is 0', async () => {
	vi.useFakeTimers();

	const isLoading = { current: true };

	const { result, rerender } = await renderHook(() => {
		return useSpinDoctor(isLoading.current, { delay: 100, minDuration: 0, showDuringHydration: false });
	});

	await advanceTimersByTime(100);
	expect(result.current).toBe(true);

	isLoading.current = false;
	await rerender();

	await advanceTimersByTime(0);
	expect(result.current).toBe(false);
});

it('counts minDuration from when spinner appeared, not from when loading stopped', async () => {
	vi.useFakeTimers();

	const isLoading = { current: true };

	const { result, rerender } = await renderHook(() => {
		return useSpinDoctor(isLoading.current, { delay: 100, minDuration: 500, showDuringHydration: false });
	});

	await advanceTimersByTime(100);
	expect(result.current).toBe(true);

	await advanceTimersByTime(200);

	isLoading.current = false;
	await rerender();

	await advanceTimersByTime(299);
	expect(result.current).toBe(true);

	await advanceTimersByTime(1);
	expect(result.current).toBe(false);
});
