// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Zoomed } from "@/shared/pictureZoom"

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

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** How the visitor is looking at the board. */
export type Look = Zoomed & {
	/** How far the board is tipped forward, in radians. */
	pitch: number
	/** How far the board is turned, in radians. */
	yaw: number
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
