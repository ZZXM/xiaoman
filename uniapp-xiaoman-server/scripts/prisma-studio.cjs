const fs = require('fs')
const path = require('path')
const { spawn } = require('child_process')

const cwd = process.cwd()
const localAppData = path.join(cwd, '.localappdata')
const appData = path.join(cwd, '.appdata')

fs.mkdirSync(localAppData, { recursive: true })
fs.mkdirSync(appData, { recursive: true })

process.env.LOCALAPPDATA = localAppData
process.env.APPDATA = appData

const prismaCli = path.join(cwd, 'node_modules', 'prisma', 'build', 'index.js')
const args = process.argv.slice(2)

const hasHostname = args.includes('--hostname') || args.includes('--host')
const hasPort = args.includes('--port')

const baseArgs = [prismaCli, 'studio']
if (!hasHostname) baseArgs.push('--hostname', '0.0.0.0')
if (!hasPort) baseArgs.push('--port', '5555')
baseArgs.push(...args)

const child = spawn(process.execPath, baseArgs, {
  stdio: 'inherit'
})

child.on('exit', (code) => process.exit(code ?? 0))
