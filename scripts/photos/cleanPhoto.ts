// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import sharp from "sharp"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const jpegQuality = 82 // Small enough to load fast, and the photos still look good. 100 is the best quality.

const longestSide = 1600 // The width or height that no photo goes over, in pixels.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Makes a photo safe to publish. Only the picture is kept: the location, date, camera and other hidden data are
 * left out.
 *
 * @param original - The photo's file contents
 * @param isMirrored - Whether to flip it, for selfies where the writing is backwards
 * @returns A smaller JPEG with nothing hidden in it
 */
export async function cleanPhoto(original: Buffer, isMirrored: boolean) {
	return await sharp(original)
		.autoOrient()
		.flop(isMirrored)
		.resize({ fit: "inside", height: longestSide, width: longestSide, withoutEnlargement: true })
		.jpeg({ mozjpeg: true, quality: jpegQuality })
		.toBuffer()
}

/**
 * @param photo - The photo's file contents
 * @returns The names of what it found, or an empty list if the photo is clean
 */
export async function findHiddenData(photo: Buffer) {
	const { comments, exif, iptc, tifftagPhotoshop, xmp } = await sharp(photo).metadata()
	return Object.entries({ comments, exif, iptc, tifftagPhotoshop, xmp })
		.filter(([, value]) => value)
		.map(([name]) => name)
}
