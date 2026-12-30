import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import preview from '#.storybook/preview';

import type { SpinDoctorOptions } from './use-spin-doctor.ts';
import { useSpinDoctor } from './use-spin-doctor.ts';

type Page = 'Dashboard' | 'Home';

interface DemoProps extends SpinDoctorOptions {
	/** Milliseconds that the simulated page change takes. */
	latency: number;
}

function Navigation({ latency, ...options }: DemoProps) {
	const [page, setPage] = useState<Page>('Home');
	const [isNavigating, setIsNavigating] = useState(false);
	const showBar = useSpinDoctor(isNavigating, options);

	const nextPage: Page = page === 'Home' ? 'Dashboard' : 'Home';

	function navigate() {
		setIsNavigating(true);
		setTimeout(() => {
			setPage(nextPage);
			setIsNavigating(false);
		}, latency);
	}

	return (
		<div style={{ position: 'relative', padding: 16 }}>
			{showBar ? (
				<progress
					aria-label="Loading page"
					style={{ position: 'absolute', insetBlock: 0, insetInlineStart: 0, width: '100%' }}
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
					'An app with one loading bar for every page change. `useSpinDoctor` controls when the bar is visible. The bar never appears if the page loads before `delay` ends.',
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
