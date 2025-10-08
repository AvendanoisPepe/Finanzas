const { app, BrowserWindow, shell } = require('electron')
const path = require('path')

// Manejar instalación en Windows (Squirrel) si estuviera presente (opcional)
let isSquirrel = false
try {
	// eslint-disable-next-line import/no-extraneous-dependencies, global-require
	isSquirrel = require('electron-squirrel-startup')
} catch (_) {}
if (isSquirrel) {
	app.quit()
}

let mainWindow

function createWindow() {
	mainWindow = new BrowserWindow({
		width: 1280,
		height: 800,
		minWidth: 1024,
		minHeight: 640,
		backgroundColor: '#0b0b0b',
		show: false,
		webPreferences: {
			preload: path.join(__dirname, 'preload.js'),
			nodeIntegration: false,
			contextIsolation: true,
			sandbox: true,
			devTools: true,
		},
	})

	const isDev = !app.isPackaged

	if (isDev) {
		const devServerUrl = process.env.ELECTRON_START_URL || 'http://localhost:8080'
		mainWindow.loadURL(devServerUrl)
	} else {
		// Cargar el build empaquetado por webpack de producción dentro del asar
		// Estructura al empacar: app.asar/
		//   - electron/
		//   - Web Training/
		//   - package.json
		const indexHtml = path.join(__dirname, '..', 'Web Training', 'Web Training.html')
		mainWindow.loadFile(indexHtml)
	}

	mainWindow.once('ready-to-show', () => {
		mainWindow.show()
	})

	mainWindow.webContents.setWindowOpenHandler(({ url }) => {
		shell.openExternal(url)
		return { action: 'deny' }
	})
}

app.on('ready', createWindow)

app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
	if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
