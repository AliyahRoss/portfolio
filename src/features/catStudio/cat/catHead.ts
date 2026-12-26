// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group } from "three"
import { createWhiskers } from "@/features/catStudio/props/catProps"
import { CatName } from "@/shared/cats/catName"
import { addVoxel, listSpots, scatter, type Spot, type Voxels } from "@/shared/models/voxels"
import { extraColors, type CatLook, type Coat } from "./catLooks"
import { newCatMesh, type CatMesh } from "./catMesh"
import { addBlob, choose, paintFront } from "./catShapes"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

enum EyeShape {
	grumpy = "grumpy",
	normal = "normal",
	wide = "wide"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const cheekStripes = [[6, 0], [6, -2], [5, -3]] as const

const foreheadStripes = [[1, 3], [1, 4], [1, 5], [3, 4], [3, 5], [5, 3], [6, 2]] as const

// What's different about each head.
const heads: Readonly<Record<CatName, HeadShape>> = {
	[CatName.kaneki]: {
		ears: { height: 6, isNotched: false, width: 6, x: 5, y: 4 },
		eyes: EyeShape.grumpy,
		radius: [8.4, 6.8, 6.6]
	},
	[CatName.lady]: {
		ears: { height: 6, isNotched: true, width: 6, x: 5, y: 4 },
		eyes: EyeShape.wide,
		radius: [8.4, 6.6, 6.2]
	},
	[CatName.muffin]: {
		ears: { height: 7, isNotched: false, width: 5, x: 4, y: 3 },
		eyes: EyeShape.normal,
		radius: [6.4, 5.2, 5.4]
	}
}

const sides = [-1, 1] as const // The left and the right of the picture.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The head of a cat, looking forward.
export class CatHead {
	readonly group = new Group()
	private areEyesShut = false
	private readonly face: CatMesh
	private readonly lidColor: string
	private readonly lids: readonly string[] // The cubes that the eyelids cover.

	constructor({ coat, name }: CatLook) {
		const { ears, eyes, radius } = heads[name]
		const voxels: Voxels = new Map()
		addSkull(voxels, coat, radius)
		if (eyes === EyeShape.grumpy) addCheeks(voxels, coat)
		for (let i = 0, len = sides.length; i < len; i++) {
			const side = sides[i]
			addEar(voxels, side, ears, coat)
			addStripes(voxels, side, radius, coat)
		}
		paintFront(voxels, 0, 5, coat.dark)
		this.lids = sides.map((side) => addEye(voxels, side, coat, eyes)).flat()
		addNose(voxels, coat)
		this.face = newCatMesh(voxels)
		this.lidColor = coat.base
		this.group.add(this.face.mesh, createWhiskers())
	}

	/**
	 * @param isShut - Whether the eyes are closed
	 */
	shutEyes(isShut: boolean) {
		if (this.areEyesShut === isShut) return
		const color = isShut ? this.lidColor : null
		this.areEyesShut = isShut
		this.face.paint(this.lids, color)
	}
}

/**
 * @param look - The cat
 * @returns Its head
 */
export function newCatHead(look: CatLook) {
	return new CatHead(look)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Ears = {
	height: number
	isNotched: boolean // A piece is missing from the ear on the right.
	width: number
	x: number
	y: number
}

type HeadShape = { ears: Ears, eyes: EyeShape, radius: Spot }

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param voxels - The head
 * @param coat - The cat's colors
 */
function addCheeks(voxels: Voxels, coat: Coat) {
	for (let i = 0, len = sides.length; i < len; i++) {
		const side = sides[i]
		addBlob(voxels, [side * 6.5, -3, -1], [3.6, 3.6, 4], (x, y, z) => {
			if (scatter(x, y, z) < 0.3) return coat.cream
			return choose((x + y) % 4 === 0, coat.dark, coat.light)
		}, 2.4)
	}
}

/**
 * @param voxels - The head
 * @param side - -1 is the left of the picture, and 1 the right
 * @param ears - The size and place
 * @param coat - The cat's colors
 */
function addEar(voxels: Voxels, side: number, { height, isNotched, width, x: place, y }: Ears, coat: Coat) {
	const center = side * place
	const _addRow = (up: number) => {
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

	for (let up = 0; up < height; up++) _addRow(up)
}

/**
 * @param voxels - The head
 * @param side - -1 is the left of the picture, and 1 the right
 * @param coat - The cat's colors
 * @param shape - What the eye looks like
 * @returns The cubes that the eyelid covers
 */
function addEye(voxels: Voxels, side: number, coat: Coat, shape: EyeShape) {
	switch (shape) {
		case EyeShape.grumpy: return addGrumpyEye(voxels, side, coat)
		case EyeShape.normal: return addNormalEye(voxels, side, coat)
		case EyeShape.wide: return addWideEye(voxels, side, coat)
	}
}

/**
 * @param voxels - The head
 * @param side - -1 is the left of the picture, and 1 the right
 * @param coat - The cat's colors
 * @returns The cubes that the eyelid covers
 */
function addGrumpyEye(voxels: Voxels, side: number, coat: Coat) {
	const glint = side > 0 ? 4 : -2
	const columns = [2, 3, 4]
	for (let i = 0, len = columns.length; i < len; i++) paintFront(voxels, side * columns[i], 2, coat.dark)
	return listSpots([2, -1, 0], [4, 1, 0]).map(([x, y]) => {
		const isGlint = y === 0 && side * x === glint && x !== 2
		const isLid = y === 1 || (y === 0 && x === 2)
		let color = coat.eye
		if (isGlint) color = extraColors.glint
		else if (isLid) color = coat.dark
		else if (x === 3 && y > -1) color = extraColors.pupil
		return paintFront(voxels, side * x, y, color)
	})
}

/**
 * @param voxels - The head
 * @param side - -1 is the left of the picture, and 1 the right
 * @param coat - The cat's colors
 * @returns The cubes that the eyelid covers
 */
function addNormalEye(voxels: Voxels, side: number, coat: Coat) {
	const glint = side > 0 ? 4 : -2
	return listSpots([2, -1, 0], [4, 1, 0]).map(([x, y]) => {
		let color = coat.eye
		if (y === 1 && side * x === glint) color = extraColors.glint
		else if (x === 3 && y > -1) color = extraColors.pupil
		return paintFront(voxels, side * x, y, color)
	})
}

/**
 * @param voxels - The head
 * @param coat - The cat's colors
 */
function addNose(voxels: Voxels, coat: Coat) {
	const columns = [-1, 0, 1]
	for (let i = 0, len = columns.length; i < len; i++) paintFront(voxels, columns[i], -1, coat.nose)
	paintFront(voxels, 0, -2, coat.nose)
	paintFront(voxels, 0, -3, coat.dark)
}

/**
 * @param voxels - The head
 * @param coat - The cat's colors
 * @param radius - How far the head reaches across, up and forward
 */
function addSkull(voxels: Voxels, coat: Coat, radius: Spot) {
	addBlob(voxels, [0, 0, 0], radius, (x, y, z) => {
		if (z < 1 && Math.sin(z * 1.1 + y * 0.3) > 0.5) return coat.dark
		return choose(scatter(x, y, z) < 0.25, coat.light, coat.base)
	}, 2.7)
	addBlob(voxels, [0, -2.6, radius[2] - 1], [3.4, 2.1, 2.4], (_x, y) => choose(y < -2, coat.chin, coat.light), 2.4)
}

/**
 * @param voxels - The head
 * @param side - -1 is the left of the picture, and 1 the right
 * @param radius - How far the head reaches across, up and forward
 * @param coat - The cat's colors
 */
function addStripes(voxels: Voxels, side: number, [width, height]: Spot, coat: Coat) {
	const stripes = [...foreheadStripes.filter(([, y]) => y < height), ...cheekStripes.filter(([x]) => x < width)]
	for (let i = 0, len = stripes.length; i < len; i++) {
		const [x, y] = stripes[i]
		paintFront(voxels, side * x, y, coat.dark)
	}
}

/**
 * @param voxels - The head
 * @param side - -1 is the left of the picture, and 1 the right
 * @param coat - The cat's colors
 * @returns The cubes that the eyelid covers
 */
function addWideEye(voxels: Voxels, side: number, coat: Coat) {
	const glint = side > 0 ? 4 : -3
	const round = listSpots([2, -1, 0], [5, 2, 0]).filter(([x, y]) => (x > 2 && x < 5) || (y > -1 && y < 2))
	return round.map(([x, y]) => {
		let color = coat.eye
		if (y === 2 && side * x === glint) color = extraColors.glint
		else if (x > 2 && x < 5 && y > -1) color = extraColors.pupil
		return paintFront(voxels, side * x, y, color)
	})
}
