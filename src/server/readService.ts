// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const timeLimit = 8_000 // How long another website gets to answer, in milliseconds.

export const userAgent = "portfolio" // How my server introduces itself to other websites.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Asks another website for data. The answer is saved, so that website is only asked again once it's too old.
 *
 * @param address - The full address
 * @param seconds - How long to keep the answer
 * @returns The data. It fails if the website doesn't answer properly.
 */
export async function readService<Data>(address: string, seconds: number): Promise<Data> {
	const response = await fetch(address, {
		headers: { "User-Agent": userAgent },
		next: { revalidate: seconds },
		signal: AbortSignal.timeout(timeLimit)
	})
	if (!response.ok) throw new Error(`${new URL(address).hostname} answered with ${response.status}.`)
	return response.json()
}
