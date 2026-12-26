// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { addVoxel, scatter, type Spot, type Voxels } from "@/shared/voxels"
import { extraColors, type CatName, type Coat } from "./catLooks"
import { addBlob, choose, paintFront } from "./catShapes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The stripes on the forehead and the cheeks, on both sides. */
const foreheadStripes = [[1, 3], [1, 4], [1, 5], [3, 4], [3, 5], [5, 3], [6, 2]] as const
const cheekStripes = [[6, 0], [6, -2], [5, -3]] as const

const sides = [-1, 1] as const

/** What's different about each head. */
const heads: Record<CatName, HeadShape> = {
	Kaneki: { ears: { height: 6, width: 6, x: 5, y: 4 }, eyes: "grumpy", radius: [8.4, 6.8, 6.6] },
	Lady: { ears: { height: 6, isNotched: true, width: 6, x: 5, y: 4 }, eyes: "wide", radius: [8.4, 6.6, 6.2] },
	Muffin: { ears: { height: 7, width: 5, x: 4, y: 3 }, eyes: "normal", radius: [6.4, 5.2, 5.4] }
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type Ears = { height: number, isNotched?: boolean, width: number, x: number, y: number }

type HeadShape = { ears: Ears, eyes: "grumpy" | "normal" | "wide", radius: Spot }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Builds the head of a cat, looking forward.
 *
 * @param name - The cat
 * @param coat - Its colors
 * @returns The cubes, and which of them the eyelids cover
 */
export function buildHead(name: CatName, coat: Coat) {
	const { ears, eyes, radius } = heads[name]
	const [width, height, depth] = radius
	const voxels: Voxels = new Map()
	addBlob(voxels, [0, 0, 0], radius, (x, y, z) => {
		if (z < 1 && Math.sin(z * 1.1 + y * 0.3) > 0.5) return coat.dark
		return choose(scatter(x, y, z) < 0.25, coat.light, coat.base)
	}, 2.7)
	addBlob(voxels, [0, -2.6, depth - 1], [3.4, 2.1, 2.4], (x, y) => choose(y < -2, coat.chin, coat.light), 2.4)
	if (eyes === "grumpy") addCheeks(voxels, coat)
	for (const side of sides) {
		addEar(voxels, side, ears, coat)
		for (const [x, y] of foreheadStripes) if (y < height) paintFront(voxels, side * x, y, coat.dark)
		for (const [x, y] of cheekStripes) if (x < width) paintFront(voxels, side * x, y, coat.dark)
	}
	paintFront(voxels, 0, 5, coat.dark)
	const lids = sides.map((side) => {
		if (eyes === "wide") return addWideEye(voxels, side, coat)
		return addEye(voxels, side, coat, eyes === "grumpy")
	}).flat()
	for (const x of [-1, 0, 1]) paintFront(voxels, x, -1, coat.nose)
	paintFront(voxels, 0, -2, coat.nose)
	paintFront(voxels, 0, -3, coat.dark)
	return { lids, voxels }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Adds the fluffy cheeks of a long-haired cat.
 *
 * @param voxels - The head
 * @param coat - The cat's colors
 */
function addCheeks(voxels: Voxels, coat: Coat) {
	for (const side of sides) addBlob(voxels, [side * 6.5, -3, -1], [3.6, 3.6, 4], (x, y, z) => {
		if (scatter(x, y, z) < 0.3) return coat.cream
		return choose((x + y) % 4 === 0, coat.dark, coat.light)
	}, 2.4)
}

/**
 * Adds an ear.
 *
 * @param voxels - The head
 * @param side - -1 is the left of the picture, and 1 the right
 * @param ears - The size and place
 * @param coat - The cat's colors
 */
function addEar(voxels: Voxels, side: number, { height, isNotched, width, x: place, y }: Ears, coat: Coat) {
	const center = side * place
	for (let up = 0; up < height; up++) {
		const half = width / 2 * (1 - up / height) + 0.6
		const outside = up > height - 3 ? coat.dark : coat.base
		const notch = up < 4 ? 1 : 0
		for (let x = Math.ceil(center - half); x <= center + half; x++) {
			const isMissing = isNotched && side > 0 && up >= 2 && (x - center) * side >= notch
			if (isMissing) continue
			const isInside = Math.abs(x - center) < half - 0.9 && up < height - 1
			const inside = isInside ? coat.ear : coat.base
			addVoxel(voxels, [x, y + up, 0], outside)
			addVoxel(voxels, [x, y + up, 1], inside)
		}
	}
}

/**
 * Adds an eye. A grumpy one is half closed.
 *
 * @param voxels - The head
 * @param side - -1 is the left of the picture, and 1 the right
 * @param coat - The cat's colors
 * @param isGrumpy - Whether it's half closed
 * @returns The cubes that the eyelid covers
 */
function addEye(voxels: Voxels, side: number, coat: Coat, isGrumpy: boolean) {
	const glintX = side > 0 ? 4 : -2
	const glintY = isGrumpy ? 0 : 1
	const lids: string[] = []
	for (const x of [2, 3, 4]) {
		if (isGrumpy) paintFront(voxels, side * x, 2, coat.dark)
		for (const y of [-1, 0, 1]) {
			const isGlint = y === glintY && side * x === glintX && !(isGrumpy && x === 2)
			const isLid = isGrumpy && (y === 1 || (y === 0 && x === 2))
			let color = coat.eye
			if (isGlint) color = extraColors.glint
			else if (isLid) color = coat.dark
			else if (x === 3 && y > -1) color = extraColors.pupil
			lids.push(paintFront(voxels, side * x, y, color))
		}
	}
	return lids
}

/**
 * Adds a big round eye.
 *
 * @param voxels - The head
 * @param side - -1 is the left of the picture, and 1 the right
 * @param coat - The cat's colors
 * @returns The cubes that the eyelid covers
 */
function addWideEye(voxels: Voxels, side: number, coat: Coat) {
	const glint = side > 0 ? 4 : -3
	const lids: string[] = []
	for (const x of [2, 3, 4, 5])
		for (const y of [-1, 0, 1, 2]) {
			const isCorner = (x === 2 || x === 5) && (y === -1 || y === 2)
			if (isCorner) continue
			let color = coat.eye
			if (y === 2 && side * x === glint) color = extraColors.glint
			else if (x > 2 && x < 5 && y > -1) color = extraColors.pupil
			lids.push(paintFront(voxels, side * x, y, color))
		}
	return lids
}
