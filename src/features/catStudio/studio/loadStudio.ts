// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { loadSeatFonts } from "@/features/catStudio/seats/seatFonts"
import { waitForPage } from "@/shared/browser/pageLoad"
import type { StudioEvents } from "./liveStudio"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Loads the 3D cats once the page itself is ready. No other page loads them.
 *
 * @param stage - The element to fill
 * @param events - What to do when something happens
 * @returns What the buttons can do, or null if the visitor already left
 */
export async function loadStudio(stage: HTMLElement, events: StudioEvents) {
	await waitForPage()
	const [{ newLiveStudio }] = await Promise.all([import("./liveStudio"), loadSeatFonts()])
	if (events.signal.aborted) return null
	const studio = newLiveStudio(stage, events)
	studio.start()
	return studio
}
