import chalk, { type ChalkInstance } from 'chalk'
import { watch } from 'chokidar'
import { terminal as $ } from 'terminal-kit'
import type { Path } from 'util/path'

// function hyperlink(link: string, text: string): string {
// 	return `\x1b]8;;${link}\x1b\\${text}\x1b]8;;\x1b\\`
// }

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
		content = content
			// Replace log line prefixes with colored versions
			.replace(/^\[(\d+:\d+:\d+)\] \[(\w+) thread\/(\w+)\]:/gm, (_, time, thread, type) => {
				let typeColor: ChalkInstance

				switch (type) {
					case 'INFO':
						typeColor = chalk.blueBright
						break
					case 'WARN':
						typeColor = chalk.yellow
						break
					case 'ERROR':
						typeColor = chalk.red
						break

					default:
						typeColor = chalk.green
				}

				return [
					chalk.gray(time),
					chalk.gray(' '),
					thread,
					chalk.gray('/'),
					typeColor(type),
					chalk.gray(':'),
				].join('')
			})
			.replace(
				/Failed to load function (.+)\r?\n(.+)\r?\n((?:\tat.+\r?\n)+)(?:Caused by: (.+))\r?\n((?:\tat.+\r?\n)+)(?:\t\.\.\. \d+ more)/gm,
				(_, func, error, stack, cause, causeStack) => {
					return [
						chalk.redBright(`Failed to load function `),
						chalk.yellowBright(func),
						chalk.redBright(`:\n`),
						chalk.redBright(error),
						chalk.redBright(`\n`),
						chalk.redBright(stack),
						chalk.redBright(`Caused by: `),
						chalk.yellowBright(cause),
						chalk.redBright(`\n`),
						chalk.redBright(causeStack),
					].join('')
				}
			)
			.replace(
				/Couldn't load tag (\S+) as it is missing following references: ((?:\S+ \(from [\S]+\)(?:, )?)+)/gm,
				(_, tag, refs) => {
					return [
						chalk.redBright(`Couldn't load tag `),
						chalk.yellowBright(tag),
						chalk.redBright(` as it is missing following references: `),
						chalk.yellowBright(refs),
						'\n',
					].join('')
				}
			)

		$.white(content)
	}
}
