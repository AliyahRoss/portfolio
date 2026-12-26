// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { waitForPage } from "@/shared/browser/pageLoad"
import type { BoardEvents } from "./liveBoard"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Loads the 3D board once the page is ready and the visitor is close to it. Until then it costs nothing.
 *
 * @param stage - The element to fill
 * @param events - What to do when something happens
 * @returns What the buttons beside the board can do with it, unless the visitor already left
 */
export async function loadBoard(stage: HTMLElement, events: BoardEvents) {
	await waitForPage()
	await waitUntilNear(stage, events.signal)
	const { newLiveBoard } = await import("./liveBoard")
	if (events.signal.aborted) return null
	const board = newLiveBoard(stage, events)
	board.start()
	return board
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * Waits until an element is on the screen, or almost.
 *
 * @param element - The element
 * @param signal - Stops waiting
 * @returns Nothing, once it's near
 */
function waitUntilNear(element: HTMLElement, signal: AbortSignal) {
	return new Promise<void>((resolve) => {
		const watcher = new IntersectionObserver((entries) => {
			const latest = entries.at(-1)
			if (!latest || !latest.isIntersecting) return
			watcher.disconnect()
			resolve()
		}, { rootMargin: "300px" })
		watcher.observe(element)
		signal.addEventListener("abort", () => watcher.disconnect())
	})
}
