// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Pose } from "./catPoses"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The size of one picture on a sprite sheet. */
export const pictureSize = 256

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** Draws a cat. */
export type CatPicture = {
	/** Gets the sprite sheet for other clothes ready, before the cat needs it. */
	prepare: (address: string) => void
	/**
	 * Shows one picture of a sprite sheet. Until the sheet is ready, the cat stays as it is. Says whether there's
	 * anything to see yet.
	 */
	show: (address: string, pose: Pose) => boolean
	/** Forgets every sprite sheet. */
	stop: () => void
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Draws a cat on a canvas. A browser needs a moment to unpack a sprite sheet, and a background image is empty during
 * that time. Here the old picture stays until the new sheet is unpacked, so a cat never disappears when it changes its
 * clothes. Only the sheets it needs now are kept, because they take a lot of memory.
 *
 * @param canvas - The canvas
 * @returns The controls
 */
export function createCatPicture(canvas: HTMLCanvasElement): CatPicture {
	const context = canvas.getContext("2d")
	const sheets = new Map<string, ImageBitmap | null>()
	let hasStopped = false
	let shown = ""
	let wanted = ""

	const _forget = (address: string) => {
		const sheet = sheets.get(address)
		if (sheet) sheet.close()
		sheets.delete(address)
	}

	const _prepare = async (address: string) => {
		if (sheets.has(address)) return
		sheets.set(address, null)
		try {
			const answer = await fetch(address)
			const sheet = await createImageBitmap(await answer.blob())
			if (hasStopped) sheet.close()
			else sheets.set(address, sheet)
		} catch {
			// It tries again the next time
			sheets.delete(address)
		}
	}

	return {
		prepare: (address) => {
			_prepare(address)
			for (const other of [...sheets.keys()])
				if (other !== address && other !== wanted && sheets.get(other)) _forget(other)
		},
		show: (address, { column, row }) => {
			const picture = `${address} ${column} ${row}`
			const sheet = sheets.get(address)
			wanted = address
			if (!sheet) _prepare(address)
			if (!sheet || !context || picture === shown) return shown !== ""
			shown = picture
			context.clearRect(0, 0, pictureSize, pictureSize)
			context.drawImage(
				sheet,
				column * pictureSize,
				row * pictureSize,
				pictureSize,
				pictureSize,
				0,
				0,
				pictureSize,
				pictureSize
			)
			return true
		},
		stop: () => {
			hasStopped = true
			for (const address of [...sheets.keys()]) _forget(address)
		}
	}
}
