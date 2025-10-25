import { Database } from 'bun:sqlite'

function main() {
	using db = new Database('C:/Users/Snave/AppData/Roaming/ModrinthApp/app.db')
	// console.log(db.query(`SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;`).all())
	const customDir = db.query<Modrinth.Settings, any>(`SELECT * FROM settings;`).get()?.custom_dir
	console.log(customDir)
}

void main()
