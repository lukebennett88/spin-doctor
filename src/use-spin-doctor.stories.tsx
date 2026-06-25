import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import preview from '#.storybook/preview';

import type { SpinDoctorOptions } from './use-spin-doctor.ts';
import { useSpinDoctor } from './use-spin-doctor.ts';

type Page = 'Dashboard' | 'Home';

interface DemoProps extends SpinDoctorOptions {
	/** How long the simulated page navigation takes, in milliseconds. */
	latency: number;
}

function Navigation({ latency, ...options }: DemoProps) {
	const [page, setPage] = useState<Page>('Home');
	const [isNavigating, setIsNavigating] = useState(false);
	const showBar = useSpinDoctor(isNavigating, options);

	const next: Page = ({ Dashboard: 'Home', Home: 'Dashboard' } as const)[page];

	function navigate() {
		setIsNavigating(true);
		setTimeout(() => {
			setPage(next);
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
					Go to {next}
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
				component: [
					'A tiny app with a single, global loading bar.',
					'Navigation waits for the next page’s data, and `useSpinDoctor` gates the bar so quick navigations finish before it ever shows',
				].join('\n'),
			},
		},
	},
});

/** A slow navigation outlasts `delay`, so the global bar appears until the next page is ready, then disappears. */
export const SlowNavigationShowsBar = meta.story({
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: /go to dashboard/i }));
		await waitFor(() => expect(canvas.getByRole('progressbar')).toBeVisible());
		await waitFor(() => expect(canvas.getByRole('heading', { name: 'Dashboard' })).toBeVisible());
		await waitFor(() => expect(canvas.queryByRole('progressbar')).toBeNull());
	},
});

/**
 * A fast navigation finishes before `delay`, so the bar never shows — the page swaps instantly with no flash of loading
 * UI.
 */
export const FastNavigationStaysInstant = meta.story({
	args: { latency: 150 },
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: /go to dashboard/i }));
		await waitFor(() => expect(canvas.getByRole('heading', { name: 'Dashboard' })).toBeVisible());
		await expect(canvas.queryByRole('progressbar')).toBeNull();
	},
});
