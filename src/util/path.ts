import { readdir } from 'fs/promises'
import { join } from 'path'

type PathFilter = 'file' | 'directory' | ((path: Path) => Promise<boolean> | boolean)

function normalize(path: string) {
	return path.replace(/\\/g, '/').replace(/\/+/g, '/')
}

/**
 * A simple wrapper around filesystem paths.
 */
export class Path {
	private path: string

	constructor(...args: Array<string | Path>) {
		this.path = normalize(join(...args.map(arg => arg.toString())))
	}

	static join(...args: Array<string | Path>) {
		return new Path(...args)
	}

	/**
	 * Returns a new path with environment variables replaced.
	 *
	 * Expects variables to be in the format `$VAR_NAME`.
	 *
	 * If a variable is not found in the environment, it will be ignored.
	 */
	expandEnvironmentVars() {
		return new Path(
			this.path.replace(/\$([A-Z_][A-Z0-9_]*)/gi, (_, name) => Bun.env[name] ?? '$' + name)
		)
	}

	/** Appends the given path components to this path and returns a new Path instance. */
	append(...args: Array<string | Path>) {
		return new Path(this, ...args)
	}

	async exists() {
		return Bun.file(this.path).exists()
	}

	async isFile() {
		return Bun.file(this.path)
			.stat()
			.then(stat => stat.isFile())
			.catch(() => false)
	}

	async isDirectory() {
		return Bun.file(this.path)
			.stat()
			.then(stat => stat.isDirectory())
			.catch(() => false)
	}

	async readChildren(filter?: PathFilter): Promise<Path[]> {
		return readdir(this.path).then(async children => {
			const paths = children.map(entry => new Path(this.path, entry))

			if (filter === 'file') {
				filter = async path => path.isFile()
			} else if (filter === 'directory') {
				filter = async path => path.isDirectory()
			}

			if (filter) {
				const filtered: Path[] = []
				for (const path of paths) {
					if (await filter(path)) filtered.push(path)
				}
				return filtered
			}

			return paths
		})
	}

	toString() {
		return this.path
	}
}
