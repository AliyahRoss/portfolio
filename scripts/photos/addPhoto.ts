// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { mkdir, readFile, writeFile } from "node:fs/promises"
import { parseArgs } from "node:util"
import { cleanPhoto, findHiddenData } from "./cleanPhoto.ts"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const bytesPerKB = 1024
const folder = "public/photos"

const namePattern = /^[a-z\d]+(-[a-z\d]+)*$/ // Lowercase words with dashes between them, like graduation-cap.

const usage = "Use it like this: npm run photo -- \"C:/path/to/photo.jpg\" new-name --flip."

// *********************************************************************************************************************
// Script **************************************************************************************************************
// *********************************************************************************************************************

const { positionals, values } = parseArgs({ allowPositionals: true, options: { flip: { type: "boolean" } } })
const [path, name] = positionals
if (!path || !name) throw new Error(usage)
if (!namePattern.test(name)) throw new Error("Use only lowercase letters, numbers and dashes in the name.")

const photo = await cleanPhoto(await readFile(path), Boolean(values.flip))
const hidden = await findHiddenData(photo)
if (hidden.length) throw new Error(`The photo still has hidden data: ${hidden.join(", ")}.`)

await mkdir(folder, { recursive: true })
await writeFile(`${folder}/${name}.jpg`, photo)
console.log(`Saved ${folder}/${name}.jpg (${Math.round(photo.length / bytesPerKB)} KB).`)
console.log("Now look at it closely for addresses, name badges, screens and other people.")
