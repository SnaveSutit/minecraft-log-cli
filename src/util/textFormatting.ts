import chalk, {
	colorNames,
	type BackgroundColorName,
	type ColorName,
	type ForegroundColorName,
} from 'chalk'

export function toForeground(color: ColorName) {
	if (!colorNames.includes(color)) return color as ForegroundColorName
	if (!color.startsWith('bg')) return color as ForegroundColorName
	return (color.slice(2, 3).toLowerCase() + color.slice(3)) as ForegroundColorName
}

export function toBackground(color: ColorName) {
	if (!colorNames.includes(color)) return color as BackgroundColorName
	if (color.startsWith('bg')) return color as BackgroundColorName
	return ('bg' + color.slice(0, 1).toUpperCase() + color.slice(1)) as BackgroundColorName
}

export enum CHARS {
	ARROW_LEFT = '',
	ARROW_RIGHT = '',
	SPLIT_LEFT = '',
	SPLIT_RIGHT = '',
	ROUND_LEFT = '',
	ROUND_RIGHT = '',
	BLOCK = '█',
}

interface ArrowBackgroundOptions {
	foreground?: ForegroundColorName
	prefix?: CHARS | string
	invertPrefix?: boolean
	suffix?: CHARS | string
	invertSuffix?: boolean
}

export function styleBackground(
	text: string,
	background: BackgroundColorName,
	{
		foreground = 'black',
		prefix = CHARS.ARROW_LEFT,
		invertPrefix = false,
		suffix = CHARS.ARROW_RIGHT,
		invertSuffix = false,
	}: ArrowBackgroundOptions = {}
): string {
	const invertedForeground = toForeground(background)
	const invertedBackground = toBackground(foreground)

	const leftArrowFinal = invertPrefix
		? chalk[foreground][background](prefix)
		: chalk[invertedForeground][invertedBackground](prefix)

	const rightArrowFinal = invertSuffix
		? chalk[foreground][background](suffix)
		: chalk[invertedForeground][invertedBackground](suffix)

	return leftArrowFinal + chalk[background][foreground](text) + rightArrowFinal
}

const SMALL_CHARS = {
	A: 'ᴀ',
	B: 'ʙ',
	C: 'ᴄ',
	D: 'ᴅ',
	E: 'ᴇ',
	F: 'ꜰ',
	G: 'ɢ',
	H: 'ʜ',
	I: 'ɪ',
	J: 'ᴊ',
	K: 'ᴋ',
	L: 'ʟ',
	M: 'ᴍ',
	N: 'ɴ',
	O: 'ᴏ',
	P: 'ᴘ',
	Q: 'ꞯ',
	R: 'ʀ',
	S: 'ꜱ',
	T: 'ᴛ',
	U: 'ᴜ',
	V: 'ᴠ',
	W: 'ᴡ',
	X: 'x',
	Y: 'ʏ',
	Z: 'ᴢ',
	'0': '⁰',
	'1': '¹',
	'2': '²',
	'3': '³',
	'4': '⁴',
	'5': '⁵',
	'6': '⁶',
	'7': '⁷',
	'8': '⁸',
	'9': '⁹',
	'(': '⁽',
	')': '⁾',
	'=': '⁼',
	'+': '⁺',
	'-': '⁻',
	':': '꞉',
} as const

export function smallify(str: string): string {
	let result = ''
	for (const char of str) {
		result += SMALL_CHARS[char.toUpperCase() as keyof typeof SMALL_CHARS] ?? char
	}
	return result
}
