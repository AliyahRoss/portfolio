// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Asks my server for something new to show. The page is complete without it, so a failure stays quiet.
 *
 * @param address - The address on this site
 * @returns The answer, or null if there isn't one
 */
export async function readNews<News>(address: string): Promise<News | null> {
	try {
		const response = await fetch(address)
		if (!response.ok) return null
		return await response.json()
	} catch {
		return null
	}
}
