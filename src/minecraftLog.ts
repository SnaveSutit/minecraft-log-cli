import chalk, { type ColorName } from 'chalk'
import { watch } from 'chokidar'
import { terminal as $ } from 'terminal-kit'
import type { Path } from 'util/path'
import { styleBackground } from 'util/textFormatting'

// const COLOR_MAP = {
// 	'0': '\u001b[0;30m',
// 	'1': '\u001b[0;34m',
// 	'2': '\u001b[0;32m',
// 	'3': '\u001b[0;36m',
// 	'4': '\u001b[0;31m',
// 	'5': '\u001b[0;35m',
// 	'6': '\u001b[0;33m',
// 	'7': '\u001b[0;37m',
// 	'8': '\u001b[0;90m',
// 	'9': '\u001b[0;94m',
// 	a: '\u001b[0;92m',
// 	b: '\u001b[0;96m',
// 	c: '\u001b[0;91m',
// 	d: '\u001b[0;95m',
// 	e: '\u001b[0;93m',
// 	f: '\u001b[0;97m',

// 	k: '\u001b[5m', // Obfuscated - (Uses blinking text since obfuscation isn't supported in terminal)
// 	l: '\u001b[1m', // Bold
// 	m: '\u001b[9m', // Strikethrough
// 	n: '\u001b[4m', // Underline
// 	o: '\u001b[3m', // Italic
// 	r: '\u001b[0m', // Reset
// } as const

// function resolveFormattingCodes(text: string): string {
// 	return (
// 		text.replace(/§([0-9a-fk-or])/g, (all: string, code: keyof typeof COLOR_MAP) => {
// 			const color = COLOR_MAP[code]
// 			if (!color) return all!
// 			return color
// 		}) + COLOR_MAP.r
// 	)
// }

const CHAT_PREFIX = chalk.white('󰭹 ')

function formatJavaErrors(text: string): string {
	return text
		.replace(
			/Failed to load function (.+)\r?\n(.+)\r?\n((?:\tat.+\r?\n)+)(?:Caused by: (.+))\r?\n((?:\tat.+\r?\n)+)(?:\t\.\.\. \d+ more)/gm,
			(...[_, func, error, _stack, _cause, _causeStack]: string[]) => {
				error = error!
					.replace(
						/.+(java\.[\w\.]+): Whilst parsing command on line (\d+):\s*(.+)/,
						(_, name: string, line: string, message: string) =>
							styleBackground(
								chalk.white.bold(` ${name.split('.').pop()!} `),
								'bgRed',
								{}
							) +
							' whilst parsing command on line ' +
							chalk.yellowBright(line) +
							': ' +
							message
					)
					.replace(/java\.[\w.]+/g, match => chalk.gray(match))
					.replace(/<--\[HERE\]/, chalk.yellowBright.italic(`<--[HERE]`))

				return (
					chalk.redBright('Failed to load function ') +
					chalk.yellowBright(func) +
					'\n' +
					styleBackground(chalk.white.bold(` FAILED TO LOAD FUNCTION `), 'bgRed', {}) +
					chalk.redBright(`\n Function ${chalk.yellowBright(func)}`) +
					chalk.redBright(`\n Encountered ${error}`)
				)
			}
		)
		.replace(
			/Couldn't load tag (\S+) as it is missing following references: ((?:\S+ \(from [\S]+\)(?:, )?)+)/gm,
			(...[_, tag, refs]: string[]) => {
				return (
					chalk.redBright(`Couldn't load tag ${chalk.yellowBright(tag)}`) +
					chalk.redBright(` as it is missing following references: `) +
					chalk.yellowBright(refs) +
					'\n'
				)
			}
		)
}

function formatChatMessage(text: string): string {
	return text
		.replace(
			// System chat
			/^(?:\[(\w+)\])\s*\[CHAT\]\s*(.+)/gm,
			(_, source: string, message: string) => {
				message = message
					.replace(
						/^\s*((?:Unknown|Invalid).+?)[:.](.+)/,
						(_, title, message) =>
							styleBackground(
								chalk.white.bold(` ${title.trim().toUpperCase()} `),
								'bgRed',
								{}
							) +
							' ' +
							chalk.redBright(message.trim())
					)
					.replace(/(.+)<--\[HERE\]/, (match, cmd) =>
						chalk.redBright(cmd + chalk.yellowBright('<--[HERE]'))
					)

				return (
					CHAT_PREFIX +
					chalk.bgMagenta(chalk.white.bold(` 󰆍 ${source} `)) +
					' ' +
					chalk.gray(message)
				)
			}
		)
		.replace(
			// Player chat
			/^\[CHAT\]\s*<(.+?)>(.+)/gm,
			(_, username: string, message: string) => {
				return CHAT_PREFIX + chalk.white.bold(username) + chalk.greenBright(message)
			}
		)
		.replace(
			// /me chat messages
			/^\[CHAT\]\s*\* (.+?) (.+)/gm,
			(_, username: string, message: string) => {
				return (
					CHAT_PREFIX +
					'* ' +
					chalk.italic(chalk.white.bold(username) + ' ' + chalk.greenBright(message))
				)
			}
		)
		.replace(
			// Command chat
			/^\[CHAT\]\s*\[(.+)\](.+)/gm,
			(_, name: string, message: string) => {
				return (
					CHAT_PREFIX +
					chalk.bgBlue.white.bold(` 󰆍 ${name} `) +
					chalk.greenBright(message)
				)
			}
		)
		.replace(
			// Misc chat
			/^\[CHAT\](.+)/gm,
			(_, chatLine: string) => {
				return CHAT_PREFIX + chalk.greenBright(chatLine)
			}
		)
		.replace(
			// Insecure message warning
			/^\[Not Secure\](.+)/gm,
			(_, message: string) => {
				return chalk.red('󰒃') + chalk.gray(message)
			}
		)
}

export class MinecraftLog {
	private content = ''

	constructor(public path: Path) {}

	tail() {
		console.clear()
		const watcher = watch(this.path.toString(), {
			persistent: false,
			usePolling: true,
			awaitWriteFinish: {
				stabilityThreshold: 200,
				pollInterval: 100,
			},
		})

		const log = Bun.file(this.path.toString())

		const onChange = async () => {
			const newContent = await log.text()
			const newLines = newContent.slice(this.content.length)
			this.content = newContent
			this.print(newLines)
		}

		watcher
			.on('add', onChange)
			.on('change', onChange)
			.on('unlink', () => {
				console.clear()
				$.red(`Log file at ${this.path.toString()} was deleted.\n`)
			})
	}

	print(content: string) {
		content = formatJavaErrors(content)
			// Replace un-modified lines with colored versions
			.replace(
				/^\[(\d+:\d+:\d+)\] \[(\w+)(?: thread)?\/(\w+)\]: *(.+)/gm,
				(...[_, time, thread, type, content]: string[]) => {
					let typeColor: ColorName = 'green'

					switch (type) {
						case 'INFO':
							typeColor = 'blueBright'
							break
						case 'WARN':
							typeColor = 'yellowBright'
							break
						case 'ERROR':
							typeColor = 'redBright'
							break
					}

					content = formatChatMessage(content!)

					return (
						chalk.greenBright('󰍳 ') +
						chalk.gray(`${time} `) +
						chalk.magentaBright(thread!.toUpperCase()) +
						'  ' +
						chalk[typeColor](type) +
						': ' +
						chalk(content)
					)
				}
			)

		$(content)
	}
}
