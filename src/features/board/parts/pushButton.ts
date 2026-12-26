// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group, type Object3D } from "three"
import { addVoxel, createVoxelMesh, fillBox, type Spot, type Voxels } from "@/shared/models/voxels"
import { boardColors } from "./boardColors"
import type { Part } from "./boardParts"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const legs: readonly Spot[] = [[-1, 0, 0], [-1, 0, 4], [5, 0, 0], [5, 0, 4]]

const pressDepth = 1.2 // How far the top goes down when it's pressed.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// A small push button with four metal legs.
export class PushButton {
	readonly cap: Object3D // The black top.
	readonly group = new Group()

	constructor(part: Part, at: Spot) {
		this.cap = createVoxelMesh(createCap(), part)
		this.group.add(createVoxelMesh(createBody(), part), this.cap)
		this.group.position.set(...at)
	}

	/**
	 * @param isDown - Whether it's pressed
	 */
	press(isDown: boolean) {
		this.cap.position.y = -pressDepth * Number(isDown)
	}
}

/**
 * @param part - The part of the board it belongs to
 * @param at - The place of its corner
 * @returns The button
 */
export function newPushButton(part: Part, at: Spot) {
	return new PushButton(part, at)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The cubes of the metal case and its legs
 */
function createBody() {
	const body: Voxels = new Map()
	fillBox(body, [0, 0, 0], [4, 1, 4], boardColors.buttonBody)
	fillBox(body, [0, 2, 0], [4, 2, 4], (x, _y, z) => {
		const isCorner = x % 4 === 0 && z % 4 === 0
		const color = isCorner ? boardColors.buttonCorner : boardColors.buttonMetal
		return color
	})
	for (let i = 0, len = legs.length; i < len; i++) addVoxel(body, legs[i], boardColors.silver)
	return body
}

/**
 * @returns The cubes of the black top
 */
function createCap() {
	const cap: Voxels = new Map()
	fillBox(cap, [1, 3, 1], [3, 4, 3], boardColors.buttonCap)
	return cap
}
