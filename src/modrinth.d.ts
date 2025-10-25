declare namespace Modrinth {
	interface Profile {
		path: string
		install_stage: string | null
		name: string
		icon_path: string | null
		game_version: string
		mod_loader: string | null
		mod_loader_version: string | null
		groups: Uint8Array
		linked_project_id: unknown | null
		linked_version_id: unknown | null
		locked: unknown | null
		created: number
		modified: number
		last_played: number
		submitted_time_played: number
		recent_time_played: number
		override_java_path: unknown | null
		override_extra_launch_args: Uint8Array
		override_custom_env_vars: Uint8Array
		override_mc_memory_max: number
		override_mc_force_fullscreen: unknown | null
		override_mc_game_resolution_x: unknown | null
		override_mc_game_resolution_y: unknown | null
		override_hook_pre_launch: unknown | null
		override_hook_wrapper: unknown | null
		override_hook_post_exit: unknown | null
		protocol_version: unknown | null
		launcher_feature_version: string | null
	}

	interface Settings {
		id: number
		max_concurrent_downloads: number | null
		max_concurrent_writes: number | null
		theme: string | null
		default_page: string | null
		collapsed_navigation: number | null
		advanced_rendering: number | null
		native_decorations: number | null
		telemetry: number | null
		discord_rpc: number | null
		developer_mode: number | null
		onboarded: number | null
		extra_launch_args: Uint8Array
		custom_env_vars: Uint8Array
		mc_memory_max: number | null
		mc_force_fullscreen: number | null
		mc_game_resolution_x: number | null
		mc_game_resolution_y: number | null
		hide_on_process_start: number | null
		hook_pre_launch: string | null
		hook_wrapper: string | null
		hook_post_exit: string | null
		custom_dir: string | null
		prev_custom_dir: string | null
		migrated: number | null
		personalized_ads: number | null
		toggle_sidebar: number | null
		feature_flags: string | null
		hide_nametag_skins_page: number | null
		skipped_update: string | null
		pending_update_toast_for_version: string | null
		auto_download_updates: string | null
	}
}
