// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Pose } from "@/features/cats/cat/catPoses"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const pictureSize = 256 // The size of one picture on a sprite sheet, in pixels.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Draws a cat on a canvas. A browser needs a moment to unpack a sprite sheet, and a background image is empty during
// that time. Here the old picture stays until the new sheet is unpacked, so a cat never disappears when it changes its
// clothes. Only the sheets it needs now are kept, because they take a lot of memory.
export class CatPicture {
	private readonly context: CanvasRenderingContext2D | null
	private hasStopped = false
	// The sprite sheets by their addresses. One that is still loading is null.
	private readonly sheets = new Map<string, ImageBitmap | null>()
	private shown = "" // The picture on the canvas: the address, the column and the row.
	private wanted = "" // The address of the sheet the cat needs right now.

	constructor(canvas: HTMLCanvasElement) {
		this.context = canvas.getContext("2d")
	}

	/**
	 * Gets the sprite sheet for other clothes ready before the cat needs it, and forgets the ones it doesn't need.
	 *
	 * @param address - The address of the sheet
	 */
	prepare(address: string) {
		this.load(address)
		const others = [...this.sheets.keys()]
		for (let i = 0, len = others.length; i < len; i++) {
			const other = others[i]
			if (other !== address && other !== this.wanted && this.sheets.get(other)) this.forget(other)
		}
	}

	/**
	 * Shows one picture of a sprite sheet. Until the sheet is ready, the cat stays as it is.
	 *
	 * @param address - The address of the sheet
	 * @param pose - The picture
	 * @returns Whether there's anything to see yet
	 */
	show(address: string, { column, row }: Pose) {
		const picture = `${address} ${column} ${row}`
		const sheet = this.sheets.get(address)
		this.wanted = address
		if (!sheet) this.load(address)
		if (!sheet || !this.context || picture === this.shown) return this.shown !== ""
		const [x, y] = [column * pictureSize, row * pictureSize]
		this.shown = picture
		this.context.clearRect(0, 0, pictureSize, pictureSize)
		this.context.drawImage(sheet, x, y, pictureSize, pictureSize, 0, 0, pictureSize, pictureSize)
		return true
	}

	stop() {
		this.hasStopped = true
		const addresses = [...this.sheets.keys()]
		for (let i = 0, len = addresses.length; i < len; i++) this.forget(addresses[i])
	}

	/**
	 * @param address - The address of the sheet
	 */
	private forget(address: string) {
		const sheet = this.sheets.get(address)
		if (sheet) sheet.close()
		this.sheets.delete(address)
	}

	/**
	 * Loads and unpacks a sheet, unless that already happened.
	 *
	 * @param address - The address of the sheet
	 */
	private async load(address: string) {
		if (this.sheets.has(address)) return
		this.sheets.set(address, null)
		try {
			const answer = await fetch(address)
			const sheet = await createImageBitmap(await answer.blob())
			if (this.hasStopped) sheet.close()
			else this.sheets.set(address, sheet)
		} catch {
			// It tries again the next time
			this.sheets.delete(address)
		}
	}
}

/**
 * @param canvas - The canvas to draw on
 * @returns The picture, which is empty at first
 */
export function newCatPicture(canvas: HTMLCanvasElement) {
	return new CatPicture(canvas)
}
