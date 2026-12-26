// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { waitForPage } from "@/shared/pageLoad"
import { loadSeatFonts } from "./seatFonts"
import type { StudioEvents } from "./startStudio"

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
	const [{ startStudio }] = await Promise.all([import("./startStudio"), loadSeatFonts()])
	if (events.signal.aborted) return null
	return startStudio(stage, events)
}
