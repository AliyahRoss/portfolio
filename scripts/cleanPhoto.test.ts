// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import sharp from "sharp"
import { expect, test } from "vitest"
import { cleanPhoto, findHiddenData } from "./cleanPhoto.ts"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
test("removes the location and everything else hidden", async () => {
	const original = await photoWithLocation()
	expect(await findHiddenData(original)).toContain("exif")
	expect(await findHiddenData(await cleanPhoto(original, false))).toEqual([])
})

test("shrinks large photos and keeps their shape", async () => {
	const { height, width } = await sharp(await cleanPhoto(await photoWithLocation(), false)).metadata()
	expect([width, height]).toEqual([1600, 800])
})

test("flips mirrored photos", async () => {
	const pixels = await sharp(await cleanPhoto(await photoWithLocation(), true)).raw().toBuffer()
	expect(pixels[0]).toBeLessThan(50)
	expect(pixels[1599 * 3]).toBeGreaterThan(200)
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Makes a test photo with a white left half, a black right half and a GPS location.
 *
 * @returns The photo's file contents
 */
async function photoWithLocation() {
	const white = await sharp({ create: { background: "white", channels: 3, height: 1000, width: 1000 } }).png().toBuffer()
	return await sharp({ create: { background: "black", channels: 3, height: 1000, width: 2000 } })
		.composite([{ input: white, left: 0, top: 0 }])
		.withExif({ IFD0: { Model: "Camera" }, IFD3: { GPSLatitude: "1/1 2/1 3/1", GPSLatitudeRef: "N" } })
		.jpeg()
		.toBuffer()
}
