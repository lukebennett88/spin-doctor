/// <reference types="vite-plus/test/browser-playwright" />

declare global {
	/**
	 * Flag React reads to decide whether `act(...)` is supported. `vitest-browser-react` manages it for its own helpers;
	 * tests set it manually when calling React's raw `act`.
	 */
	// eslint-disable-next-line no-var
	var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

export {};
