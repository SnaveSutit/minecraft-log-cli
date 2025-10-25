declare global {
	interface Array<T> {
		pushIfNonNull: typeof pushIfNonNull
	}
}

function pushIfNonNull<T>(this: T[], ...items: Array<T | null | undefined>): void {
	for (const item of items) {
		if (item !== null && item !== undefined) {
			this.push(item)
		}
	}
}

Object.assign(Array.prototype, { pushIfNonNull })
