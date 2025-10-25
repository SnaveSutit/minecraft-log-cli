namespace Curseforge {
	interface Manifest {
		minecraft: {
			version: string
			modLoaders: Array<{ id: string; primary: boolean }>
			recommendedRam: number
		}
		manifestType: string
		manifestVersion: number
		name: string
		version: string
		author: string
		files: Array<{ projectID: number; fileID: number; required: boolean }>
		overrides: string
	}
	// Legacy format
	interface MinecraftInstance {
		gameVersion: string
		gameVersionFlavor: unknown
		gameVersionTypeId: unknown
		guid: string
		installDate: string
		installPath: string
		lastPlayed: string
		lastPreviousMatchUpdate: string
		lastRefreshAttempt: string
		manifest: Manifest
		name: 'Create Clockwork'
		wasNameManuallyChanged: false
	}
}
