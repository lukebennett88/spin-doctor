import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, expect, it, onTestFinished, vi } from 'vite-plus/test';
import { renderHook } from 'vitest-browser-react';

import type { SpinDoctorOptions } from './use-spin-doctor.ts';
import { useSpinDoctor } from './use-spin-doctor.ts';

async function advanceTimersByTime(ms: number) {
	// React's `act` warns unless this flag is set. `vitest-browser-react` sets it only for its own `act` calls.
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

it('waits for the delay on a client-only render when showDuringHydration is true', async () => {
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

it.each([
	['Infinity', Number.POSITIVE_INFINITY],
	['longer than setTimeout supports', 2 ** 31],
])('does not show the spinner early when delay is %s', async (_name, delay) => {
	vi.useFakeTimers();

	const { result } = await renderHook(() => {
		return useSpinDoctor(true, { delay });
	});

	await advanceTimersByTime(60_000);
	expect(result.current).toBe(false);
});

it('keeps the spinner visible when minDuration is Infinity', async () => {
	vi.useFakeTimers();

	const isLoading = { current: true };

	const { result, rerender } = await renderHook(() => {
		return useSpinDoctor(isLoading.current, { delay: 100, minDuration: Number.POSITIVE_INFINITY });
	});

	await advanceTimersByTime(100);
	isLoading.current = false;
	await rerender();

	await advanceTimersByTime(60_000);
	expect(result.current).toBe(true);
});

it('treats NaN and negative times as 0', async () => {
	vi.useFakeTimers();

	const isLoading = { current: true };

	const { result, rerender } = await renderHook(() => {
		return useSpinDoctor(isLoading.current, { delay: Number.NaN, minDuration: -100 });
	});

	await advanceTimersByTime(0);
	expect(result.current).toBe(true);

	isLoading.current = false;
	await rerender();

	await advanceTimersByTime(0);
	expect(result.current).toBe(false);
});

it('does not restart the delay when the component rerenders', async () => {
	vi.useFakeTimers();

	const { result, rerender } = await renderHook(() => {
		return useSpinDoctor(true, { delay: 100 });
	});

	await advanceTimersByTime(60);
	await rerender();

	await advanceTimersByTime(40);
	expect(result.current).toBe(true);
});

interface LoaderProps {
	isLoading: boolean;
	options?: SpinDoctorOptions;
}

function Loader({ isLoading, options }: LoaderProps) {
	return useSpinDoctor(isLoading, options) ? 'spinner' : 'no spinner';
}

/** Renders `Loader` to HTML, then hydrates that HTML. */
async function hydrateLoader(props: LoaderProps) {
	const container = document.createElement('div');
	container.innerHTML = renderToString(<Loader {...props} />);
	const serverText = container.textContent;

	const onRecoverableError = vi.fn<(error: unknown) => void>();
	const root = hydrateRoot(container, <Loader {...props} />, { onRecoverableError });
	onTestFinished(() => root.unmount());
	await advanceTimersByTime(0);

	return {
		container,
		onRecoverableError,
		serverText,
		rerender: async (nextProps: LoaderProps) => {
			root.render(<Loader {...nextProps} />);
			await advanceTimersByTime(0);
		},
	};
}

it('shows the spinner in server-rendered HTML and keeps it for minDuration after hydration', async () => {
	vi.useFakeTimers();

	const options = { minDuration: 200 };
	const { container, onRecoverableError, rerender, serverText } = await hydrateLoader({ isLoading: true, options });

	expect(serverText).toBe('spinner');
	expect(container.textContent).toBe('spinner');
	expect(onRecoverableError).not.toHaveBeenCalled();

	await rerender({ isLoading: false, options });
	await advanceTimersByTime(199);
	expect(container.textContent).toBe('spinner');

	await advanceTimersByTime(1);
	expect(container.textContent).toBe('no spinner');
});

it('waits for the delay after hydration when showDuringHydration is false', async () => {
	vi.useFakeTimers();

	const options = { delay: 100, showDuringHydration: false };
	const { container, onRecoverableError, serverText } = await hydrateLoader({ isLoading: true, options });

	expect(serverText).toBe('no spinner');
	expect(onRecoverableError).not.toHaveBeenCalled();

	await advanceTimersByTime(99);
	expect(container.textContent).toBe('no spinner');

	await advanceTimersByTime(1);
	expect(container.textContent).toBe('spinner');
});

it('uses the delay for a load that starts after hydration', async () => {
	vi.useFakeTimers();

	const options = { delay: 100 };
	const { container, rerender } = await hydrateLoader({ isLoading: false, options });

	await rerender({ isLoading: true, options });
	await advanceTimersByTime(99);
	expect(container.textContent).toBe('no spinner');

	await advanceTimersByTime(1);
	expect(container.textContent).toBe('spinner');
});
