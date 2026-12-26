// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { newCatMesh } from "@/features/catStudio/cat/catMesh"
import { choose } from "@/features/catStudio/cat/catShapes"
import { CatName } from "@/shared/cats/catName"
import { addVoxel, fillBox, scatter, type Voxels } from "@/shared/models/voxels"
import { newFire } from "./fire"
import { Seat, floor } from "./seat"
import { throneColors } from "./seatColors"
import { createSign } from "./sign"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The points of the crown: how far across each one is, and how high.
const crown = [[-15, 5], [-8, 4], [0, 6], [8, 4], [15, 5]] as const

// The back of the throne is this wide to each side, and at least this high.
const back = { arch: 6, height: 27, half: 15 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Lady's seat: a throne of dark stone, gold and velvet, surrounded by fire.
export class Throne extends Seat {
	override readonly fire = newFire()

	constructor() {
		super()
		const { name, nameEdge } = throneColors
		const throne: Voxels = new Map()
		addBase(throne)
		addBack(throne)
		addArmrest(throne, -1)
		addArmrest(throne, 1)
		this.group.add(
			newCatMesh(throne).mesh,
			this.fire.mesh,
			createSign(CatName.lady, { at: [0, -9.5, 20], color: name, edge: nameEdge, size: 176 })
		)
	}
}

/**
 * @returns The throne
 */
export function newThrone() {
	return new Throne()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * Adds a slim armrest, so it doesn't hide the paws.
 *
 * @param throne - The cubes of the throne
 * @param side - -1 or 1
 */
function addArmrest(throne: Voxels, side: number) {
	const { gold, goldDark, jewel } = throneColors
	const x = side * back.half
	fillBox(throne, [x, 0, 16], [x, 5, 17], gold)
	fillBox(throne, [x - 1, floor + 3, 15], [x + 1, -1, 18], goldDark)
	fillBox(throne, [x, 6, -20], [x, 6, 17], gold)
	fillBox(throne, [x - 1, 6, 16], [x + 1, 8, 18], gold)
	addVoxel(throne, [x, 7, 19], jewel)
}

/**
 * @param throne - The cubes of the throne
 */
function addBack(throne: Voxels) {
	const { gold, jewel } = throneColors
	for (let x = -back.half; x <= back.half; x++) {
		const top = findTop(x)
		fillBox(throne, [x, floor + 3, -24], [x, top, -21], (_x, y) => paintBack(x, y, top))
	}
	for (let i = 0, len = crown.length; i < len; i++) {
		const [x, height] = crown[i]
		const tip = findTop(x) + height
		fillBox(throne, [x - 1, findTop(x) + 1, -23], [x + 1, tip - 2, -22], gold)
		addVoxel(throne, [x, tip - 1, -22], gold)
		addVoxel(throne, [x, tip, -22], jewel)
	}
}

/**
 * @param throne - The cubes of the throne
 */
function addBase(throne: Voxels) {
	const { gold, goldDark } = throneColors
	fillBox(throne, [-13, floor, -19], [13, -1, 19], paintBase)
	fillBox(throne, [-15, floor, -21], [15, floor + 2, 21], (_x, y) => choose(y === floor + 2, gold, goldDark))
}

/**
 * @param x - How far across
 * @returns How high the back is there
 */
function findTop(x: number) {
	return back.height + Math.round(back.arch * Math.cos(x / back.half * Math.PI / 2))
}

/**
 * @param x - How far across
 * @param y - How far up
 * @param top - How high the back is there
 * @returns The color
 */
function paintBack(x: number, y: number, top: number) {
	const { gold, goldDark, velvet, velvetDark } = throneColors
	const isFrame = Math.abs(x) > 12 || y > top - 3
	const isButton = Math.abs(x) % 8 === 0 && (y + Math.abs(x) / 2) % 8 === 0
	if (isFrame) return choose(Math.abs(x) === 13 || y === top - 2, goldDark, gold)
	return choose(isButton, gold, choose((x + y) % 8 === 0 || (x - y) % 8 === 0, velvetDark, velvet))
}

/**
 * @param x - How far across
 * @param y - How far up
 * @param z - How far forward
 * @returns The color
 */
function paintBase(x: number, y: number, z: number) {
	const { gold, stone, stoneDark, velvet, velvetDark } = throneColors
	const isCorner = Math.abs(x) === 13 && Math.abs(z) === 19
	if (y > -4) return choose(Math.abs(x) % 6 === 3 && Math.abs(z) % 6 === 3, velvetDark, velvet)
	if (y === -4 || isCorner) return gold
	return choose(scatter(x, y, z) < 0.3, stoneDark, stone)
}
