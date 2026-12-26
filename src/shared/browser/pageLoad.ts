// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Waits until the page itself has finished loading, so extras never slow it down.
 *
 * @returns Nothing, once the page is ready
 */
export async function waitForPage() {
	if (document.readyState === "complete") return
	await new Promise((resolve) => addEventListener("load", resolve, { once: true }))
}
