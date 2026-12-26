// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Vector3 } from "three"
import { newCatMesh } from "@/features/catStudio/cat/catMesh"
import { choose, createBlock } from "@/features/catStudio/cat/catShapes"
import { CatName } from "@/shared/cats/catName"
import { fillBox, scatter, type Spot, type Voxels } from "@/shared/models/voxels"
import { Seat, floor } from "./seat"
import { chairColors } from "./seatColors"
import { createSign } from "./sign"

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Kaneki's seat: a simple black folding chair, with a folded blanket as the cushion.
export class Chair extends Seat {
	constructor() {
		super()
		const { frame, name, pad } = chairColors
		this.group.add(
			newCatMesh(createBlanket()).mesh,
			createBlock([28, 2, 38], [0, -7, 0], pad),
			createBlock([28, 7, 1.6], [0, -10.5, 19], pad),
			createBlock([28, 13, 1.6], [0, 23, -25.6], pad),
			createBar([-13, -20, 9.5], [13, -20, 9.5], 1.4, frame),
			createBar([-13, -20, -14.5], [13, -20, -14.5], 1.4, frame),
			createSign(CatName.kaneki, { at: [0, -10.6, 20.1], color: name, edge: pad, size: 118 })
		)
		this.group.add(...createSide(-1), ...createSide(1), createBar([-14.6, 29, -27], [14.6, 29, -27], 1.8, frame))
	}
}

/**
 * @returns The chair
 */
export function newChair() {
	return new Chair()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param from - One end
 * @param to - The other end
 * @param thickness - How thick it is
 * @param color - The color
 * @returns The bar
 */
function createBar(from: Spot, to: Spot, thickness: number, color: string) {
	const start = new Vector3(...from)
	const end = new Vector3(...to)
	const bar = createBlock([thickness, thickness, start.distanceTo(end) + thickness * 0.6], [0, 0, 0], color)
	bar.position.copy(start).add(end).multiplyScalar(0.5)
	bar.lookAt(end)
	return bar
}

/**
 * @returns The cubes of the folded blanket
 */
function createBlanket() {
	const blanket: Voxels = new Map()
	fillBox(blanket, [-13, -6, -19], [13, -1, 19], paintBlanket)
	// Round corners, and a small step where the layers end
	const spots = [...blanket.values()]
	for (let i = 0, len = spots.length; i < len; i++) {
		const { spot: [x, y, z] } = spots[i]
		const isCorner = Math.abs(x) + Math.abs(z) > 30
		const isShort = y % 2 === 0 && (Math.abs(x) === 13 || z === -19)
		if (isCorner || isShort) blanket.delete([x, y, z].join())
	}
	return blanket
}

/**
 * @param side - -1 or 1
 * @returns The frame and the feet on that side of the chair
 */
function createSide(side: number) {
	const { frame, rubber } = chairColors
	const x = side * 14.6
	const inner = x - side * 1.6
	return [
		createBar([x, 29, -27], [x, -6, -20], 1.8, frame),
		createBar([x, -6, -20], [x, floor + 1, 18], 1.8, frame),
		createBar([inner, -8, 15], [inner, floor + 1, -21], 1.8, frame),
		createBlock([2.6, 2, 3.4], [x, floor + 1, 18.4], rubber),
		createBlock([2.6, 2, 3.4], [inner, floor + 1, -21.4], rubber)
	]
}

/**
 * @param x - How far across
 * @param y - How far up
 * @param z - How far forward
 * @returns The color
 */
function paintBlanket(x: number, y: number, z: number) {
	const { blanket, blanketFold, blanketStripe } = chairColors
	if (y % 2 === 0 && y < -1) return blanketFold
	if (Math.abs(Math.abs(x) - 8) < 1) return blanketStripe
	return choose(scatter(x, y, z) < 0.15, blanketFold, blanket)
}
