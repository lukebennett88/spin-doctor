import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { expect, waitFor } from 'storybook/test';

import preview from '#.storybook/preview';

import type { SpinDoctorOptions } from './use-spin-doctor.ts';
import { useSpinDoctor } from './use-spin-doctor.ts';

type Page = 'Dashboard' | 'Home';

interface DemoProps extends SpinDoctorOptions {
	/** Milliseconds that the simulated page change takes. */
	latency: number;
}

/** `destination` is the page that's loading, or `null` when no page change is in progress. */
interface NavigationState {
	page: Page;
	destination: Page | null;
}

const containerStyle: CSSProperties = { position: 'relative', padding: 16 };
const barStyle: CSSProperties = { position: 'absolute', insetBlockStart: 0, insetInlineStart: 0, width: '100%' };

function Navigation({ latency, ...options }: DemoProps) {
	const [{ page, destination }, setNavigation] = useState<NavigationState>({ page: 'Home', destination: null });
	const showBar = useSpinDoctor(destination !== null, options);

	const nextPage: Page = page === 'Home' ? 'Dashboard' : 'Home';

	useEffect(() => {
		if (destination === null) return;

		const timer = setTimeout(() => setNavigation({ page: destination, destination: null }), latency);
		return () => clearTimeout(timer);
	}, [destination, latency]);

	const navigate = useCallback(() => setNavigation({ page, destination: nextPage }), [page, nextPage]);

	return (
		<div style={containerStyle}>
			{showBar ? (
				<progress
					aria-label="Loading page"
					style={barStyle}
				/>
			) : null}
			<div>
				<button
					onClick={navigate}
					type="button"
				>
					Go to {nextPage}
				</button>
			</div>
			<h2>{page}</h2>
		</div>
	);
}

const meta = preview.meta({
	args: { delay: 500, latency: 1200, minDuration: 200 },
	component: Navigation,
	parameters: {
		docs: {
			description: {
				component:
					'An app with one loading bar for every page change. `useSpinDoctor` controls when the bar is visible.',
			},
		},
	},
});

/** The page takes longer than `delay` to load, so the bar appears and stays until the page is ready. */
export const SlowNavigationShowsBar = meta.story({
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: /go to dashboard/i }));
		await waitFor(() => expect(canvas.getByRole('progressbar')).toBeVisible());
		await waitFor(() => expect(canvas.getByRole('heading', { name: 'Dashboard' })).toBeVisible());
		await waitFor(() => expect(canvas.queryByRole('progressbar')).toBeNull());
	},
});

/** The page loads before `delay` ends, so the bar never appears. */
export const FastNavigationStaysInstant = meta.story({
	args: { latency: 150 },
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: /go to dashboard/i }));
		await waitFor(() => expect(canvas.getByRole('heading', { name: 'Dashboard' })).toBeVisible());
		await expect(canvas.queryByRole('progressbar')).toBeNull();
	},
});
