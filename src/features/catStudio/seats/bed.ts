// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { newCatMesh } from "@/features/catStudio/cat/catMesh"
import { choose } from "@/features/catStudio/cat/catShapes"
import { MotionName } from "@/features/catStudio/motions/catMotions"
import { CatName } from "@/shared/cats/catName"
import { addVoxel, listSpots, type Voxels } from "@/shared/models/voxels"
import { Seat, floor } from "./seat"
import { bedColors } from "./seatColors"
import { createSign } from "./sign"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The bed: its middle, how far it reaches, and where the front is cut off.
const bed = { front: 20, middle: 2, reach: [28, 30, 27] } as const

const door = { height: 15, middle: 8, width: 18 } // The opening of the bed.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Muffin's seat: a soft green bed with a hood, a round opening and a pink cushion.
export class Bed extends Seat {
	override readonly front = 24

	constructor() {
		super()
		const { cushion, shell } = buildBed()
		const hood = newCatMesh(shell).mesh
		hood.castShadow = false // The hood would make it too dark to see Muffin
		this.group.add(hood, newCatMesh(cushion).mesh, createSign(CatName.muffin, {
			at: [0, -13.5, bed.front - 0.2],
			color: bedColors.cushion,
			edge: bedColors.outline,
			size: 150
		}))
	}

	/**
	 * Keeps the opening on the visitor's side, except when Muffin jumps through it.
	 *
	 * @param motion - What the cat does
	 * @param yaw - How far the cat turns to show it from its best side
	 * @returns How far the cat turns with its seat, and how far the seat turns under the cat
	 */
	override pickTurns(motion: MotionName, yaw: number) {
		switch (motion) {
			case MotionName.jumpDown: return { seat: 0, yaw: 0.8 }
			case MotionName.jumpUp: return { seat: Math.PI, yaw: 2.35 }
			case MotionName.knockOff: return { seat: 0, yaw: 0.45 }
			default: return { seat: -yaw * 0.85, yaw }
		}
	}
}

/**
 * @returns The bed
 */
export function newBed() {
	return new Bed()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The cubes of the cushion, and of the hood around it
 */
function buildBed() {
	const cushion: Voxels = new Map()
	const shell: Voxels = new Map()
	const [across, up, forward] = bed.reach
	const _addCushion = (x: number, y: number, z: number) => {
		const isPiping = y === -4 || (y === -1 && measureBed(x, y, z, 4) > 1)
		addVoxel(cushion, [x, y, z], choose(isPiping, bedColors.cushionDark, bedColors.cushion))
	}

	const spots = listSpots([-across, floor, -forward], [across, bed.middle + up, bed.front - 1])
	for (let i = 0, len = spots.length; i < len; i++) {
		const [x, y, z] = spots[i]
		if (measureBed(x, y, z, 0) > 1) continue
		const gap = Math.hypot(x / door.width, (y - door.middle) / door.height)
		const isInside = measureBed(x, y, z, 2) <= 1 && z < bed.front - 2
		const isOpen = isInside || (z > 0 && gap < 1)
		if (isOpen && y < 0 && y > -7) _addCushion(x, y, z)
		if (!isOpen) addVoxel(shell, [x, y, z], paintBed(x, y, z, gap))
	}
	return { cushion, shell }
}

/**
 * Measures how far a place is from the middle of the bed. The hood bulges between its seams, like a melon.
 *
 * @param x - How far across
 * @param y - How far up
 * @param z - How far forward
 * @param wall - How much smaller to make the bed, to find its inside
 * @returns The distance. The surface is at 1.
 */
function measureBed(x: number, y: number, z: number, wall: number) {
	const [across, up, forward] = bed.reach
	const bulge = 0.93 + 0.07 * Math.sqrt(Math.abs(Math.sin(Math.atan2(x, z) * 3)))
	return (Math.abs(x) / (across * bulge - wall)) ** 2.3
		+ (Math.abs(y - bed.middle) / (up - wall)) ** 2.3
		+ (Math.abs(z) / (forward * bulge - wall)) ** 2.3
}

/**
 * @param x - How far across
 * @param y - How far up
 * @param z - How far forward
 * @param gap - How far from the middle of the opening. The edge of the opening is at 1.
 * @returns The color
 */
function paintBed(x: number, y: number, z: number, gap: number) {
	const { inside, rim, seam, shell, stitch } = bedColors
	const angle = Math.atan2(x, z)
	const isRim = z > 10 && gap < 1.14
	const isPlus = z > 0 && y > 25 && (x === 0 || (Math.abs(x) < 4 && y === 28))
	if (isPlus) return stitch
	if (isRim) return rim
	if (z < bed.front - 2 && measureBed(x, y, z, 1) < 1) return inside
	// The hood is sewn together from six pieces
	return choose(Math.abs(Math.sin(angle * 3)) < 0.09, seam, shell)
}
