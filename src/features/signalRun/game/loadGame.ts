// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { GameEvents } from "./liveGame"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Loads the game once someone wants to play. Until then, no page loads any of it.
 *
 * @param canvas - Where to draw
 * @param events - Who hears about changes, and when to stop
 * @returns The game, or null if the visitor already closed it
 */
export async function loadGame(canvas: HTMLCanvasElement, events: GameEvents) {
	// The words on the boxes are drawn on a canvas, which doesn't wait for fonts by itself
	const [{ newLiveGame }] = await Promise.all([import("./liveGame"), document.fonts.ready])
	if (events.signal.aborted) return null
	const game = newLiveGame(canvas, events)
	game.open()
	return game
}
