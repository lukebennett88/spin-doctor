/**
 * Checks `README.md` against the source. Every example compiles, every export has a reference entry with its real
 * signature and defaults, and every link to a heading or file resolves.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import { defaultSpinDoctorOptions } from '../src/index.ts';

const root = path.resolve(import.meta.dirname, '..');
const entryPoint = path.join(root, 'src/index.ts');
const readme = readFileSync(path.join(root, 'README.md'), 'utf8');
const errors: Array<string> = [];

/** The code in every fenced block with this language. */
function getBlocks(language: string) {
	return [...readme.matchAll(new RegExp(`^\`\`\`${language}\\n(.*?)^\`\`\`$`, 'gms'))].map((match) => match[1] ?? '');
}

function getHeadings(markdown: string) {
	return [...markdown.replaceAll(/^```.*?^```$/gms, '').matchAll(/^#+ (.+)$/gm)].map((match) => match[1] ?? '');
}

/** The anchor that GitHub gives a heading. */
function toAnchor(heading: string) {
	return heading
		.toLowerCase()
		.replaceAll(/[^\w\- ]/g, '')
		.replaceAll(' ', '-');
}

/** Type-checks files that exist only in memory, resolving `spin-doctor` to the source. */
function createProgram(files: Map<string, string>) {
	const options: ts.CompilerOptions = {
		allowImportingTsExtensions: true,
		jsx: ts.JsxEmit.ReactJSX,
		module: ts.ModuleKind.NodeNext,
		moduleDetection: ts.ModuleDetectionKind.Force,
		noEmit: true,
		paths: { 'spin-doctor': [entryPoint] },
		skipLibCheck: true,
		strict: true,
		types: [],
	};
	const host = ts.createCompilerHost(options);
	host.fileExists = (file) => files.has(file) || ts.sys.fileExists(file);
	host.readFile = (file) => files.get(file) ?? ts.sys.readFile(file);
	return ts.createProgram([entryPoint, ...files.keys()], options, host);
}

function getExports() {
	const program = createProgram(new Map());
	const checker = program.getTypeChecker();
	const source = program.getSourceFile(entryPoint);
	const symbol = source && checker.getSymbolAtLocation(source);
	if (!symbol) throw new Error(`Cannot read the exports of ${entryPoint}`);

	return checker.getExportsOfModule(symbol).map((exported) => {
		const target = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
		return { isValue: (target.flags & ts.SymbolFlags.Value) !== 0, name: exported.name };
	});
}

const exported = getExports();
const names = new Set(exported.map(({ name }) => name));

// Coverage: the entries under "Reference" are the public exports.
const reference = readme.split(/^## /m).find((section) => section.startsWith('Reference\n')) ?? '';
const entries = new Set(getHeadings(reference).map((heading) => heading.replaceAll('`', '')));
for (const name of names) if (!entries.has(name)) errors.push(`\`${name}\` is exported but has no reference entry.`);
for (const entry of entries) if (!names.has(entry)) errors.push(`The \`${entry}\` entry is not a public export.`);

// Examples: each `tsx` block compiles by itself. The `ts` blocks hold the signatures, which must match the source.
const files = new Map(
	getBlocks('tsx').map((code, index) => [path.join(root, `README example ${index + 1}.tsx`), code]),
);
const comparisons = exported
	.filter(({ name }) => entries.has(name))
	.map(({ isValue, name }) => {
		const prefix = isValue ? 'typeof ' : '';
		return `export const ${name}Matches: Same<${prefix}${name}, ${prefix}import('spin-doctor').${name}> = true;`;
	});
files.set(
	path.join(root, 'README signatures.ts'),
	[
		...getBlocks('ts'),
		'type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;',
		...comparisons,
	].join('\n'),
);
for (const { file, messageText, start = 0 } of ts.getPreEmitDiagnostics(createProgram(files))) {
	const line = file?.text.split('\n')[file.getLineAndCharacterOfPosition(start).line]?.trim();
	errors.push(
		`${path.basename(file?.fileName ?? '')}: ${ts.flattenDiagnosticMessageText(messageText, '\n')} (${line})`,
	);
}

for (const [option, value] of Object.entries(defaultSpinDoctorOptions)) {
	const row = new RegExp(`^\\| \`${option}\` +\\| \`${value}\` +\\|`, 'm');
	if (!row.test(reference)) errors.push(`The options table does not give \`${option}\` the default \`${value}\`.`);
}

// Cross-links: a mention of an export links to its entry.
const prose = readme.replaceAll(/^```.*?^```$/gms, '').replaceAll(/^#.*$/gm, '');
for (const [mention, name = ''] of prose.matchAll(/`(\w+)`(?!\]\()/g)) {
	if (names.has(name)) errors.push(`A mention of ${mention} does not link to its entry.`);
}

// Links: anchors match a heading, and relative paths match a file.
for (const file of ['README.md', 'CONTRIBUTING.md']) {
	const markdown = readFileSync(path.join(root, file), 'utf8');
	const anchors = new Set(getHeadings(markdown).map(toAnchor));
	for (const [, link = ''] of markdown.matchAll(/\]\(([^)]+)\)/g)) {
		if (link.startsWith('https://')) continue;
		const isValid = link.startsWith('#') ? anchors.has(link.slice(1)) : existsSync(path.join(root, link));
		if (!isValid) errors.push(`${file}: the link to ${link} does not resolve.`);
	}
}

if (errors.length > 0) {
	process.stderr.write(`${errors.join('\n')}\n`);
	process.exitCode = 1;
}
