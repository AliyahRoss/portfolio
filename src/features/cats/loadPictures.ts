// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { waitForPage } from "@/shared/pageLoad"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Waits until the page itself has finished loading, then loads the cats' pictures.
 *
 * @param addresses - The pictures
 * @returns Nothing, once every picture is ready to show
 */
export async function loadPictures(addresses: readonly string[]) {
	await waitForPage()
	await Promise.all(addresses.map((address) => {
		const image = new Image()
		image.src = address
		return image.decode()
	}))
}
