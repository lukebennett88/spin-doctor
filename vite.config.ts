import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { RECOMMENDED_RULES } from 'oxlint-plugin-react-doctor';
import { defineConfig } from 'vite-plus';
import { playwright } from 'vite-plus/test/browser-playwright';

const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
	fmt: {
		jsdoc: true,
		printWidth: 120,
		proseWrap: 'never',
		singleAttributePerLine: true,
		singleQuote: true,
		sortImports: true,
		sortPackageJson: true,
	},
	lint: {
		categories: { correctness: 'error', perf: 'error' },
		jsPlugins: [
			{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' },
			{ name: 'react-doctor', specifier: 'oxlint-plugin-react-doctor' },
		],
		options: {
			maxWarnings: 0,
			reportUnusedDisableDirectives: 'allow',
			typeAware: true,
			typeCheck: true,
		},
		plugins: ['import', 'jsdoc', 'node', 'oxc', 'promise', 'typescript', 'unicorn', 'vitest'],
		rules: {
			...RECOMMENDED_RULES,
			curly: 'off',
			'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
			'import/no-duplicates': 'error',
			'jsdoc/check-access': 'error',
			'jsdoc/check-property-names': 'error',
			'jsdoc/check-tag-names': 'error',
			'jsdoc/empty-tags': 'error',
			'no-console': 'warn',
			'no-unused-vars': 'error',
			'prefer-const': 'error',
			'prefer-destructuring': ['error', { VariableDeclarator: { array: false, object: true } }],
			'sort-imports': 'off',
			'typescript/array-type': ['error', { default: 'generic' }],
			'typescript/await-thenable': 'error',
			'typescript/consistent-indexed-object-style': ['error', 'record'],
			'typescript/consistent-type-exports': ['error', { fixMixedExportsWithInlineTypeSpecifier: false }],
			'typescript/consistent-type-imports': ['error', { fixStyle: 'separate-type-imports', prefer: 'type-imports' }],
			'typescript/no-floating-promises': 'error',
			'typescript/no-for-in-array': 'error',
			'typescript/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
			'typescript/no-misused-spread': 'off',
			'typescript/no-non-null-assertion': 'error',
			'typescript/triple-slash-reference': 'off',
			'unicode-bom': ['error', 'never'],
			'vite-plus/prefer-vite-plus-imports': 'error',
		},
	},
	pack: {
		attw: {
			profile: 'esm-only',
		},
		dts: {
			tsgo: true,
		},
		exports: true,
		format: ['esm'],
		publint: true,
		sourcemap: true,
	},
	staged: {
		'*': 'vp check --fix',
	},
	test: {
		projects: [
			{
				extends: true,
				// Vite would otherwise find these partway through a run and load a second copy of React.
				optimizeDeps: { include: ['react-dom/client', 'react-dom/server'] },
				test: {
					browser: {
						enabled: true,
						headless: true,
						instances: [{ browser: 'chromium' }],
						provider: playwright(),
					},
					include: ['src/**/*.test.{ts,tsx}'],
				},
			},
			{
				extends: true,
				plugins: [
					// The plugin will run tests for the stories defined in your Storybook config
					// See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
					storybookTest({
						configDir: path.join(dirname, '.storybook'),
					}),
				],
				test: {
					browser: {
						enabled: true,
						headless: true,
						instances: [{ browser: 'chromium' }],
						provider: playwright({}),
					},
					name: 'storybook',
				},
			},
		],
	},
});
