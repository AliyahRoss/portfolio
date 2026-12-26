// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { extraColors, type CatLook, type Coat } from "@/shared/catModel/catLooks"
import { addBlob, addFluff, addTail, choose } from "@/shared/catModel/catShapes"
import { CatName } from "@/shared/cats/catName"
import { fillBox, scatter, type Paint, type Spot, type Voxels } from "@/shared/models/voxels"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const builders: Record<CatName, (coat: Coat) => Voxels> = {
	[CatName.kaneki]: buildKaneki,
	[CatName.lady]: buildLady,
	[CatName.muffin]: buildMuffin
}

// Muffin's orange patches: where they are, and how far they reach.
const patches = [[8, 6, 1, 3.4], [-8, 5, -4, 3.6], [3, 11, -3, 3], [-5, 8, 3, 2.4], [6, 4, -8, 3]] as const

const sides = [-1, 1] as const

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

// Where the head goes on each sitting body.
export const headPlaces: Record<CatName, Spot> = {
	[CatName.kaneki]: [0, 23, 4],
	[CatName.lady]: [0, 19, 7],
	[CatName.muffin]: [0, 12.5, 5]
}

/**
 * Builds the body of a sitting cat, without its head.
 *
 * @param look - The cat
 * @returns The cubes
 */
export function buildSittingBody({ coat, name }: CatLook) {
	return builders[name](coat)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param coat - His colors
 * @returns The cubes
 */
function buildKaneki(coat: Coat) {
	const voxels: Voxels = new Map()
	const _paint: Paint = (x, y, z) => {
		if (z > 2 && y < 9 && Math.abs(x) < 5) return choose(scatter(x, y, z) < 0.3, coat.light, coat.cream)
		if (z < -5 && Math.abs(x) < 3) return coat.dark
		if (Math.sin(y * 0.95 + Math.abs(x) * 0.35 + z * 0.2) > 0.5) return coat.dark
		return choose(scatter(x, y, z) < 0.35, coat.light, coat.base)
	}
	addBlob(voxels, [0, 9, -2], [8.6, 10.5, 8.6], _paint, 2.4)
	for (let i = 0, len = sides.length; i < len; i++) {
		const side = sides[i]
		addBlob(voxels, [side * 6, 4.5, 1], [4.6, 5, 6.4], _paint, 2.4)
	}
	addBlob(voxels, [0, 14, 2.5], [8, 6.5, 6.4], (x, y, z) => {
		if (z <= 3 || Math.abs(x) >= 5) return _paint(x, y, z)
		return choose(scatter(x, y, z) < 0.4, coat.cream, coat.light)
	}, 2.4)
	addFluff(voxels, 0.3)
	const edges = [-4, 1]
	for (let i = 0, len = edges.length; i < len; i++) {
		const left = edges[i]
		fillBox(voxels, [left, 0, 5], [left + 3, 11, 8], (x, y) => choose(y % 3 === 1, coat.dark, coat.light))
		fillBox(voxels, [left, 0, 9], [left + 3, 1, 10], coat.base)
	}
	const points: readonly Spot[] = [[5, 3, -8], [12, 3, -7], [15, 2, -1], [16, -4, 2], [16, -12, 3]]
	addTail(voxels, points, (share) => 2.2 + Math.sin(share * Math.PI) * 1.3 + share * 0.8, (share, ...spot) => {
		if (share > 0.82 || Math.sin(share * 26) > 0.3) return coat.dark
		return choose(scatter(...spot) < 0.4, coat.cream, coat.base)
	})
	return voxels
}

/**
 * Builds Lady, who stretches her front paws out. Her pouch hangs down on both sides.
 *
 * @param coat - Her colors
 * @returns The cubes
 */
function buildLady(coat: Coat) {
	const voxels: Voxels = new Map()
	const _paint: Paint = (x, y, z) => {
		if (y > 8 + Math.abs(x) * 0.2 && z < 1) return choose(scatter(x, y, z) < 0.15, coat.base, coat.dark)
		if (Math.sin(z * 0.95 + y * 0.35) > 0.5) return coat.dark
		return choose(scatter(x, y, z) < 0.3, coat.light, coat.base)
	}
	const _paintPouch: Paint = (x, y, z) => {
		if (Math.sin(z * 0.95) > 0.8) return coat.base
		return choose(scatter(x, y, z) < 0.55, extraColors.pouchLight, extraColors.pouch)
	}
	addBlob(voxels, [0, 7, -4], [9.8, 8.4, 11.4], _paint, 2.4)
	addBlob(voxels, [0, 3, -3], [10.8, 4, 10], _paint, 2.4)
	addBlob(voxels, [-7.6, 2.3, -0.5], [5.4, 3.5, 7.2], _paintPouch, 2.4)
	addBlob(voxels, [7, 2, -0.5], [4.9, 3, 6.9], _paintPouch, 2.4)
	for (let i = 0, len = sides.length; i < len; i++) {
		const side = sides[i]
		addBlob(voxels, [side * 6.4, 4, -8], [4.6, 5, 5.6], _paint, 2.4)
	}
	addBlob(voxels, [0, 8, 4], [8, 8.2, 5.8], (x, y, z) => {
		if (y % 3 === 0) return coat.dark
		return choose(scatter(x, y, z) < 0.4, coat.cream, coat.base)
	}, 2.4)
	const edges = [-5, 2]
	for (let i = 0, len = edges.length; i < len; i++) {
		const left = edges[i]
		fillBox(voxels, [left, 0, 5], [left + 3, 2, 14], (x, y, z) => {
			return choose(z % 3 === 0 && z < 13, coat.dark, coat.light)
		})
	}
	const points: readonly Spot[] = [[3, 2, -14], [9, 2, -14], [12, 2, -7], [12, 2, 3]]
	addTail(voxels, points, () => 1.9, (share) => {
		return choose(share > 0.85 || Math.sin(share * 30) > 0.2, coat.dark, coat.base)
	})
	return voxels
}

/**
 * @param coat - Her colors
 * @returns The cubes
 */
function buildMuffin(coat: Coat) {
	const voxels: Voxels = new Map()
	addBlob(voxels, [0, 5, -2], [8.2, 5.8, 8.2], (x, y, z) => {
		const patch = patches.find(([left, up, forward, reach]) => {
			return Math.hypot(x - left, y - up, z - forward) < reach + scatter(x, y, z)
		})
		if (patch) return choose(scatter(z, x, y) < 0.2, coat.light, extraColors.patch)
		if (Math.sin(z * 0.9 + Math.abs(x) * 0.3 + Math.sin(y * 0.5)) > 0.5) return coat.dark
		return choose(scatter(x, y, z) < 0.3, coat.light, coat.base)
	}, 2.6)
	addBlob(voxels, [0, 5.5, 3.5], [6.2, 5.2, 4.2], (x, y, z) => {
		if (y % 4 === 0) return coat.dark
		if (scatter(x, y, z) < 0.3) return extraColors.patch
		return choose(scatter(z, x, y) < 0.4, coat.light, coat.base)
	}, 2.4)
	for (let i = 0, len = sides.length; i < len; i++) {
		const side = sides[i]
		addBlob(voxels, [side * 3, 1, 7], [2.3, 1.8, 2.2], () => coat.chin, 3)
	}
	const points: readonly Spot[] = [[3, 2, -10], [-5, 2, -11], [-10, 2, -5], [-10, 2, 2], [-7, 2, 7]]
	addTail(voxels, points, () => 2, (share, ...spot) => {
		if (share > 0.75 || Math.sin(share * 28) > 0.35) return coat.dark
		return choose(scatter(...spot) < 0.3, extraColors.patch, coat.base)
	})
	return voxels
}
