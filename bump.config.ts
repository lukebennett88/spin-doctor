import { defineConfig } from 'bumpp';

export default defineConfig({
	// bumpp only bumps and commits; CI tags and publishes on merge to main.
	commit: 'release: v%s',
	tag: false,
	push: false,
});
