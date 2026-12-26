// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { limit } from "@/shared/helpers/numbers"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const mostZoom = 5 // The picture never gets more than this many times larger.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// Which part of a zoomed picture shows.
export type Zoomed = {
	x: number // How far the picture is moved to the left. At zoom 3, this goes from 0 to 2.
	y: number // How far it's moved up.
	zoom: number // 1 shows the whole picture.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Moves the zoomed picture, without showing anything outside of it.
 *
 * @param look - What shows now
 * @param across - How far to move to the right. 1 is the width of the picture.
 * @param down - How far to move down. 1 is the height of the picture.
 * @returns The new look
 */
export function slide<Look extends Zoomed>(look: Look, across: number, down: number): Look {
	const most = look.zoom - 1
	return { ...look, x: limit(look.x - across, 0, most), y: limit(look.y - down, 0, most) }
}

/**
 * @param look - What shows now
 * @param factor - How much larger the picture gets
 * @param spot - The place that stays, from 0 to 1 across and down
 * @returns The new look
 */
export function zoomAt<Look extends Zoomed>(look: Look, factor: number, spot: { x: number, y: number }): Look {
	const zoom = limit(look.zoom * factor, 1, mostZoom)
	const growth = zoom / look.zoom
	const x = (look.x + spot.x) * growth - spot.x
	const y = (look.y + spot.y) * growth - spot.y
	return slide({ ...look, x, y, zoom }, 0, 0)
}
