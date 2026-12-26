// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { waitForPage } from "@/shared/browser/pageLoad"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Waits until the page itself has finished loading, then loads the cats' pictures.
 *
 * @param sheets - The sprite sheets of the cats, which are only downloaded. Unpacked, they take a lot of memory.
 * @param addresses - The other pictures
 * @returns Nothing, once every picture is ready to show
 */
export async function loadPictures(sheets: readonly string[], addresses: readonly string[]) {
	await waitForPage()
	await Promise.all(sheets.map(async (address) => {
		const answer = await fetch(address)
		return answer.blob()
	}))
	await Promise.all(addresses.map((address) => {
		const image = new Image()
		image.src = address
		return image.decode()
	}))
}
