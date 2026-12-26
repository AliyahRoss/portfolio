// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { resumeFile } from "../../src/shared/site/resumeFile.ts"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const browsers = [
	"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
	"C:/Program Files/Google/Chrome/Application/chrome.exe",
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
	"/usr/bin/google-chrome"
]

// How often to try deleting the browser's files, and how long to wait in between, in milliseconds.
const cleanup = { maxRetries: 5, retryDelay: 200 }

const loadTime = 5_000 // How long the page gets to load, in the browser's own milliseconds.

const timeLimit = 60_000 // How long the browser gets for everything, in milliseconds.

// The page to print. The site has to run there, so start it first with "npm run build" and "npm start".
const [, , address = "http://localhost:3000/resume"] = process.argv

const browser = browsers.find((path) => existsSync(path))
if (!browser) throw new Error("Printing the resume needs Edge or Chrome.")

const folder = mkdtempSync(join(tmpdir(), "resume-"))
const print = join(folder, "resume.pdf")
spawnSync(browser, [
	"--headless=new",
	"--no-pdf-header-footer",
	`--virtual-time-budget=${loadTime}`,
	`--print-to-pdf=${print}`,
	`--user-data-dir=${join(folder, "browser")}`,
	address
], { timeout: timeLimit })
if (!existsSync(print)) throw new Error(`The browser couldn't print ${address}. Is the site running?`)

// The browser writes down which computer it ran on. Spaces keep the file the same length, which PDFs depend on.
const pdf = readFileSync(print, "latin1").replace(/\/Creator \((?:\\.|[^\\)])*\)/, (found) => {
	return "/Creator ()".padEnd(found.length)
})
writeFileSync(`public${resumeFile}`, pdf, "latin1")
rmSync(folder, { ...cleanup, force: true, recursive: true })
console.log(`Saved public${resumeFile}`)
