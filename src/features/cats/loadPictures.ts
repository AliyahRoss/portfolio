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
	if (document.readyState !== "complete")
		await new Promise((resolve) => addEventListener("load", resolve, { once: true }))
	await Promise.all(addresses.map((address) => {
		const image = new Image()
		image.src = address
		return image.decode()
	}))
}
