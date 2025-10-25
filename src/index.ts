import { getMinecraftLauncherProfiles } from 'installFinder'
import { MinecraftLog } from 'minecraftLog'
import { terminal as $ } from 'terminal-kit'
import { parseArgs } from 'util'
import { Path } from 'util/path'

async function promptForProfile() {
	const launchers = await getMinecraftLauncherProfiles().then(launchers =>
		launchers.filter(launcher => launcher.profiles.length > 0)
	)

	if (launchers.length === 0) {
		$.red('No Minecraft profiles found on this system.\n')
		return
	}

	console.clear()
	$.green('Select a launcher:\n')
	const { selectedIndex } = await $.singleColumnMenu(
		launchers.map(launcher => launcher.name),
		{
			cancelable: false,
			selectedStyle: $.brightGreen,
			leftPadding: ' ○ ',
			selectedLeftPadding: ' ● ',
		}
	).promise
	const selectedLauncher = launchers[selectedIndex]!

	console.clear()
	$.green(`Select a profile from ${selectedLauncher.name}:\n`)

	const { selectedIndex: profileIndex } = await $.gridMenu(
		selectedLauncher.profiles.map(profile => profile.name),
		{ selectedStyle: $.brightGreen, leftPadding: ' ○ ', selectedLeftPadding: ' ● ' }
	).promise
	const selectedProfile = selectedLauncher.profiles[profileIndex]!
	console.clear()

	return selectedProfile
}

async function main() {
	const args = parseArgs({
		args: Bun.argv.slice(2),
		options: {
			log: { type: 'string', multiple: false },
		},
	})

	let logPath: Path

	if (args.values.log) {
		logPath = new Path(args.values.log)
	} else {
		const profile = await promptForProfile()
		if (!profile) return
		logPath = profile.absolute_path.append('logs/latest.log')
	}

	const log = new MinecraftLog(logPath)
	log.tail()
}

void main()
