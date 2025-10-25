import { Database } from 'bun:sqlite'
import './util/array'
import { assert } from './util/assert'
import { Path } from './util/path'

interface MinecraftProfile {
	name: string
	absolute_path: Path
}

function getAppPath(): Path {
	switch (process.platform) {
		case 'win32':
			assert(() => !!Bun.env.USERPROFILE, 'USERPROFILE environment variable is not set')
			return new Path(Bun.env.USERPROFILE!, 'AppData/Roaming')

		case 'linux':
			assert(() => !!Bun.env.HOME, 'HOME environment variable is not set')
			return new Path(Bun.env.HOME!)

		case 'darwin':
			assert(() => !!Bun.env.HOME, 'HOME environment variable is not set')
			return new Path(Bun.env.HOME!, 'Library/Application Support')

		default:
			throw new Error(`Unsupported platform: ${process.platform}`)
	}
}

async function getVanillaProfiles(): Promise<MinecraftProfile[]> {
	const path =
		process.platform === 'darwin'
			? new Path(getAppPath(), 'minecraft')
			: new Path(getAppPath(), '.minecraft')

	return (await path.isDirectory()) ? [{ name: 'Main', absolute_path: path }] : []
}

async function getProfileFromCurseforgeManifest(path: Path): Promise<MinecraftProfile | undefined> {
	const modernPath = path.append('manifest.json')
	const legacyPath = path.append('minecraftinstance.json')

	if (await modernPath.exists()) {
		const manifestData: Curseforge.Manifest = await Bun.file(modernPath.toString()).json()
		return {
			name: manifestData.name,
			absolute_path: path,
		}
	} else if (await legacyPath.exists()) {
		const instanceData: Curseforge.MinecraftInstance = await Bun.file(
			legacyPath.toString()
		).json()
		return {
			name: instanceData.name,
			absolute_path: path,
		}
	}
}

async function getCurseforgeProfiles(): Promise<MinecraftProfile[]> {
	const path =
		process.platform === 'darwin'
			? new Path(getAppPath(), 'curseforge/Instances')
			: new Path(getAppPath(), '.curseforge/Instances')

	const profiles: MinecraftProfile[] = []

	for (const instancePath of await path.readChildren('directory')) {
		const profile = await getProfileFromCurseforgeManifest(instancePath)
		if (profile) profiles.push(profile)
	}

	return profiles.sort((a, b) => a.name.localeCompare(b.name))
}

async function getModrinthProfiles(): Promise<MinecraftProfile[]> {
	const appPath = new Path(
		getAppPath(),
		process.platform === 'darwin' ? '$XDG_CONFIG_HOME/ModrinthApp/' : 'ModrinthApp'
	).expandEnvironmentVars()
	const databasePath = appPath.append('app.db')
	if (!(await databasePath.exists())) return []

	using db = new Database(databasePath.toString(), { readonly: true, create: false })

	const settings = db.query<Modrinth.Settings, any>(`SELECT * FROM settings;`).get()
	const rootPath = settings?.custom_dir ? new Path(settings.custom_dir) : appPath

	const profiles: MinecraftProfile[] = []
	for (const profile of db.query<Modrinth.Profile, any>('SELECT * FROM profiles;').all()) {
		profiles.push({
			name: profile.name,
			absolute_path: rootPath.append('profiles', profile.path),
		})
	}

	return profiles.sort((a, b) => a.name.localeCompare(b.name))
}

export async function getMinecraftLauncherProfiles() {
	const installs: Array<{ name: string; profiles: MinecraftProfile[] }> = []

	installs.push({ name: 'Vanilla', profiles: await getVanillaProfiles() })
	installs.push({ name: 'CurseForge', profiles: await getCurseforgeProfiles() })
	installs.push({ name: 'Modrinth', profiles: await getModrinthProfiles() })

	return installs
}
