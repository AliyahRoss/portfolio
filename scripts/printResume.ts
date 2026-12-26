// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { resumeFile } from "../src/shared/resumeFile.ts"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const browsers = [
	"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
	"C:/Program Files/Google/Chrome/Application/chrome.exe",
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
	"/usr/bin/google-chrome"
]

/** The page to print. The site has to run there, so start it first with "npm run build" and "npm start". */
const [, , address = "http://localhost:3000/resume"] = process.argv

const browser = browsers.find((path) => existsSync(path))
if (!browser) throw new Error("Printing the resume needs Edge or Chrome.")

const folder = mkdtempSync(join(tmpdir(), "resume-"))
const print = join(folder, "resume.pdf")
spawnSync(browser, [
	"--headless=new",
	"--no-pdf-header-footer",
	"--virtual-time-budget=5000",
	`--print-to-pdf=${print}`,
	`--user-data-dir=${join(folder, "browser")}`,
	address
], { timeout: 60_000 })
if (!existsSync(print)) throw new Error(`The browser couldn't print ${address}. Is the site running?`)

// The browser writes down which computer it ran on. Spaces keep the file the same length, which PDFs depend on.
const pdf = readFileSync(print, "latin1").replace(/\/Creator \((?:\\.|[^\\)])*\)/, (found) => {
	return "/Creator ()".padEnd(found.length)
})
writeFileSync(`public${resumeFile}`, pdf, "latin1")
rmSync(folder, { force: true, maxRetries: 5, recursive: true, retryDelay: 200 })
console.log(`Saved public${resumeFile}`)
