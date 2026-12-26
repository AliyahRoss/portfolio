// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Group, type Object3D } from "three"
import { boardColors } from "./boardColors"
import { addVoxel, createVoxelMesh, fillBox, type Spot, type Voxels } from "@/shared/voxels"
import type { Part } from "./boardParts"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type PushButton = {
	/** The black top, which moves down when it's pressed. */
	cap: Object3D
	group: Group
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates a small push button with four metal legs.
 *
 * @param part - The part of the board it belongs to
 * @param at - The place of its corner
 * @returns The button
 */
export function createPushButton(part: Part, at: Spot): PushButton {
	const body: Voxels = new Map()
	const top: Voxels = new Map()
	fillBox(body, [0, 0, 0], [4, 1, 4], boardColors.buttonBody)
	fillBox(body, [0, 2, 0], [4, 2, 4], (x, _y, z) => {
		const isCorner = x % 4 === 0 && z % 4 === 0
		const color = isCorner ? boardColors.buttonCorner : boardColors.buttonMetal
		return color
	})
	for (const x of [-1, 5])
		for (const z of [0, 4]) addVoxel(body, [x, 0, z], boardColors.silver)
	fillBox(top, [1, 3, 1], [3, 4, 3], boardColors.buttonCap)

	const cap = createVoxelMesh(top, part)
	const group = new Group()
	group.add(createVoxelMesh(body, part), cap)
	group.position.set(...at)
	return { cap, group }
}
