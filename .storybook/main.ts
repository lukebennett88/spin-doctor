import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
	addons: ['@chromatic-com/storybook', '@storybook/addon-docs', '@storybook/addon-mcp', '@storybook/addon-vitest'],
	framework: '@storybook/react-vite',
	stories: ['../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
});
