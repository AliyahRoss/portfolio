// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { limit } from "@/shared/numbers"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Two boxes that everything fits in: the blue board, and the red one on top of it. */
const boxes = [
	{ from: [-45, -3, -36], to: [45, 6, 40] },
	{ from: [-24, 0, -57], to: [24, 14, -3] }
] as const satisfies readonly { from: Place, to: Place }[]

/** Where every corner of those boxes is. */
const corners = boxes.map(({ from: [left, bottom, back], to: [right, top, front] }): Place[] => [
	[left, bottom, back],
	[left, bottom, front],
	[left, top, back],
	[left, top, front],
	[right, bottom, back],
	[right, bottom, front],
	[right, top, back],
	[right, top, front]
]).flat()

/** The middle of the board, which it turns around. */
export const middle: Place = [0, 0, -2]

const mostZoom = 5

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** How the visitor is looking at the board. */
export type Look = {
	/** How far the board is tipped forward, in radians. */
	pitch: number
	/** How far the zoomed picture is moved to the left and up. At zoom 3, both go from 0 to 2. */
	x: number
	y: number
	/** How far the board is turned, in radians. */
	yaw: number
	/** 1 shows the whole board. */
	zoom: number
}

type Place = readonly [x: number, y: number, z: number]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Works out where the camera goes. It can go all the way around the board in every direction.
 *
 * @param look - How the visitor is looking at the board
 * @returns Which way the camera is from the board, and which ways are up and right for it
 */
export function aimCamera({ pitch, yaw }: Pick<Look, "pitch" | "yaw">) {
	const [across, height] = [Math.cos(pitch), Math.sin(pitch)]
	const [forward, sideways] = [Math.cos(yaw), Math.sin(yaw)]
	const from: Place = [sideways * across, height, forward * across]
	const right: Place = [forward, 0, -sideways]
	const up: Place = [-sideways * height, across, -forward * height]
	return { from, right, up }
}

/**
 * Finds how far away the camera has to be to see the whole board.
 *
 * @param look - How the visitor is looking at the board
 * @param aspect - The width of the picture divided by its height
 * @param slope - How much of the board fits above the middle for each step away from it
 * @returns The distance
 */
export function fitDistance(look: Pick<Look, "pitch" | "yaw">, aspect: number, slope: number) {
	const { from, right, up } = aimCamera(look)
	const distances = corners.map((corner) => {
		const reach = Math.max(Math.abs(measure(corner, up)), Math.abs(measure(corner, right)) / aspect)
		return measure(corner, from) + reach / slope
	})
	return Math.max(...distances)
}

/**
 * Moves the zoomed picture, without showing anything outside of it.
 *
 * @param look - How the visitor is looking at the board
 * @param across - How far to move to the right. 1 is the width of the picture.
 * @param down - How far to move down. 1 is the height of the picture.
 * @returns The new look
 */
export function slide(look: Look, across: number, down: number): Look {
	const most = look.zoom - 1
	return { ...look, x: limit(look.x - across, 0, most), y: limit(look.y - down, 0, most) }
}

/**
 * Zooms in or out, and keeps one place where it is.
 *
 * @param look - How the visitor is looking at the board
 * @param factor - How much larger the board gets
 * @param spot - The place that stays, from 0 to 1 across and down
 * @returns The new look
 */
export function zoomAt(look: Look, factor: number, spot: { x: number, y: number }) {
	const zoom = limit(look.zoom * factor, 1, mostZoom)
	const growth = zoom / look.zoom
	const x = (look.x + spot.x) * growth - spot.x
	const y = (look.y + spot.y) * growth - spot.y
	return slide({ ...look, x, y, zoom }, 0, 0)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Measures how far a place is from the middle of the board, in one direction.
 *
 * @param place - The place
 * @param direction - The direction
 * @returns The distance
 */
function measure(place: Place, direction: Place) {
	const [x, y, z] = direction
	return (place[0] - middle[0]) * x + (place[1] - middle[1]) * y + (place[2] - middle[2]) * z
}
