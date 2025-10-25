import tsESLint, { type ConfigWithExtends } from 'typescript-eslint'

console.log(`⚙️ Loading ESLint config...`)

const IGNORE_PATTERNS = [
	'.DS_Store',
	'.env',
	'.env.*',
	'.github',
	'.vscode',
	'**/node_modules/**',

	// Blockbench Plugin Template
	'dist/**/*',

	// Ignore files for PNPM, NPM and YARN
	'pnpm-lock.yaml',
	'package-lock.json',
	'yarn.lock',
]

const CUSTOM_RULES: ConfigWithExtends['rules'] = {
	// ESLint
	semi: ['error', 'never'],
	'prefer-const': 'warn',
	'no-fallthrough': 'off',
	'no-mixed-spaces-and-tabs': 'off',
	'no-unreachable': 'warn',
	'@typescript-eslint/no-unused-vars': [
		'warn',
		{
			vars: 'local',
			args: 'after-used',
			argsIgnorePattern: '^_',
			ignoreRestSiblings: true,
		},
	],
	// TypeScript
	'@typescript-eslint/no-explicit-any': 'off',
	'@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: true }],
	'@typescript-eslint/array-type': ['warn', { default: 'array-simple' }],
	'@typescript-eslint/consistent-indexed-object-style': ['warn', 'record'],
	'@typescript-eslint/consistent-generic-constructors': 'warn',
	'@typescript-eslint/no-namespace': 'off',
	'@typescript-eslint/restrict-template-expressions': 'off',
	'@typescript-eslint/no-unsafe-member-access': 'off',
	'@typescript-eslint/no-unsafe-assignment': 'off',
	'@typescript-eslint/ban-ts-comment': [
		'warn',
		{
			minimumDescriptionLength: 3,
			'ts-check': false,
			'ts-expect-error': 'allow-with-description',
			'ts-ignore': true,
			'ts-nocheck': true,
		},
	],
	'@typescript-eslint/require-await': 'warn',
	'@typescript-eslint/no-unsafe-call': 'off',
	'@typescript-eslint/unbound-method': 'off',
	'@typescript-eslint/no-non-null-assertion': 'off',
	'@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
	'@typescript-eslint/member-ordering': ['warn'],
	// Naming conventions
	'@typescript-eslint/naming-convention': [
		'warn',
		{
			// DFU Version imports
			selector: ['import'],
			modifiers: ['default'],
			filter: {
				regex: 'v\\d+_\\d+_\\d+$',
				match: true,
			},
			custom: {
				match: true,
				regex: 'v\\d+_\\d+_\\d+$',
			},
			format: null,
		},
		{
			// Version Enums
			selector: ['enumMember'],
			filter: { regex: '^([\\d\\.]+)$', match: true },
			format: null,
		},
		{
			selector: ['import'],
			modifiers: ['default'],
			format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
		},
		{
			selector: 'class',
			format: ['PascalCase'],
		},
		{
			selector: ['classProperty', 'classMethod'],
			format: ['camelCase'],
		},
		{
			selector: ['classProperty', 'classMethod'],
			leadingUnderscore: 'allow',
			format: ['camelCase'],
		},
		{
			selector: ['classProperty', 'classMethod'],
			modifiers: ['private'],
			leadingUnderscore: 'allowDouble',
			trailingUnderscore: 'allowDouble',
			format: ['camelCase'],
		},
		{
			selector: 'typeProperty',
			format: null,
		},
		{
			selector: 'variable',
			modifiers: ['const', 'destructured'],
			format: null,
		},
		{
			selector: 'variable',
			modifiers: ['const', 'global'],
			types: ['function'],
			leadingUnderscore: 'allow',
			format: ['UPPER_CASE', 'camelCase'],
		},
		{
			selector: 'variable',
			modifiers: ['const', 'global'],
			leadingUnderscore: 'allow',
			format: ['UPPER_CASE'],
		},
		{
			selector: 'variable',
			modifiers: ['const', 'exported'],
			format: ['camelCase', 'UPPER_CASE'],
		},
		{
			selector: 'variableLike',
			format: ['camelCase'],
			leadingUnderscore: 'forbid',
		},
		{
			selector: 'interface',
			format: ['PascalCase'],
			leadingUnderscore: 'forbid',
		},
		{ selector: 'typeLike', format: ['PascalCase'] },
		{ selector: 'objectLiteralProperty', format: null },
		{ selector: 'default', format: ['camelCase'], leadingUnderscore: 'forbid' },
		{
			selector: 'parameter',
			modifiers: ['unused'],
			format: ['camelCase'],
			leadingUnderscore: 'allow',
		},
		{
			selector: 'parameter',
			format: ['camelCase'],
		},
		{
			selector: 'enumMember',
			format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
		},
		{
			selector: 'enum',
			format: ['UPPER_CASE'],
		},
	] satisfies NamingConventionRule,
}

export default tsESLint.config(
	{
		ignores: IGNORE_PATTERNS,
	},
	...tsESLint.configs.stylisticTypeChecked,
	{
		plugins: {
			'@typescript-eslint': tsESLint.plugin,
		},
	},
	{
		rules: CUSTOM_RULES,
	},
	{
		languageOptions: {
			parserOptions: {
				projectService: true,
				tsconfigRootDir: __dirname,
			},
		},
		linterOptions: {
			reportUnusedDisableDirectives: true,
		},
	}
)
console.log(`✅ ESLint config loaded successfully.`)

declare namespace SharedConfig {
	export type Severity = 0 | 1 | 2
	export type SeverityString = 'error' | 'off' | 'warn'
	export type RuleLevel = Severity | SeverityString

	export type RuleLevelAndOptions = [RuleLevel, ...unknown[]]

	export type RuleEntry = RuleLevel | RuleLevelAndOptions
	export type RulesRecord = Partial<Record<string, RuleEntry>>

	export type GlobalVariableOptionBase =
		| 'off'
		| /** @deprecated use `'readonly'` */ 'readable'
		| 'readonly'
		| 'writable'
		| /** @deprecated use `'writable'` */ 'writeable'
	export type GlobalVariableOptionBoolean =
		| /** @deprecated use `'readonly'` */ false
		| /** @deprecated use `'writable'` */ true
	export type GlobalVariableOption = GlobalVariableOptionBase | GlobalVariableOptionBoolean

	export type GlobalsConfig = Record<string, GlobalVariableOption>
	export type EnvironmentConfig = Record<string, boolean>

	export interface PluginMeta {
		/**
		 * The meta.name property should match the npm package name for your plugin.
		 */
		name: string
		/**
		 * The meta.version property should match the npm package version for your plugin.
		 */
		version: string
	}
}

type PredefinedFormats =
	| 'camelCase'
	| 'strictCamelCase'
	| 'PascalCase'
	| 'StrictPascalCase'
	| 'snake_case'
	| 'UPPER_CASE'

type UnderscoreOptions =
	| 'forbid'
	| 'allow'
	| 'require'
	| 'requireDouble'
	| 'allowDouble'
	| 'allowSingleOrDouble'

type Selectors =
	/** variableLike */
	| 'variable'
	| 'function'
	| 'parameter'
	/** memberLike */
	| 'parameterProperty'
	| 'classicAccessor'
	| 'enumMember'
	| 'classMethod'
	| 'objectLiteralMethod'
	| 'typeMethod'
	| 'classProperty'
	| 'objectLiteralProperty'
	| 'typeProperty'
	| 'autoAccessor'
	/** typeLike */
	| 'class'
	| 'interface'
	| 'typeAlias'
	| 'enum'
	| 'typeParameter'
	/** other */
	| 'import'

type MetaSelectors =
	| 'default'
	| 'variableLike'
	| 'memberLike'
	| 'typeLike'
	| 'method'
	| 'property'
	| 'accessor'

declare type IndividualAndMetaSelectorsString = MetaSelectors | Selectors

type Modifiers =
	/** const variable */
	| 'const'
	/** readonly members */
	| 'readonly'
	/** static members */
	| 'static'
	/** member accessibility */
	| 'public'
	| 'protected'
	| 'private'
	| '#private'
	| 'abstract'
	/** destructured variable */
	| 'destructured'
	/** variables declared in the top-level scope */
	| 'global'
	/** things that are exported */
	| 'exported'
	/** things that are unused */
	| 'unused'
	/** properties that require quoting */
	| 'requiresQuotes'
	/** class members that are overridden */
	| 'override'
	/** class methods, object function properties, or functions that are async via the `async` keyword */
	| 'async'
	/** default imports */
	| 'default'
	/** namespace imports */
	| 'namespace'

type TypeModifiers = 'boolean' | 'string' | 'number' | 'function' | 'array'

interface MatchRegex {
	match: boolean
	regex: string
}

declare interface Selector {
	custom?: MatchRegex
	filter?: string | MatchRegex
	// format options
	format: PredefinedFormats[] | null
	leadingUnderscore?: UnderscoreOptions
	modifiers?: Modifiers[]
	prefix?: string[]
	// selector options
	selector: IndividualAndMetaSelectorsString | IndividualAndMetaSelectorsString[]
	suffix?: string[]
	trailingUnderscore?: UnderscoreOptions
	types?: TypeModifiers[]
}

type NamingConventionRule = [SharedConfig.RuleEntry, ...Selector[]]
