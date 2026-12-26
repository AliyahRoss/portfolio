// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry, Color, InstancedMesh, MeshBasicMaterial, type MeshBasicMaterialParameters } from "three"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param count - How many
 * @returns Small cubes that shine by themselves, drawn in one go
 */
export function createShinyCubes(count: number) {
	const cubes = new InstancedMesh(new BoxGeometry(1, 1, 1), shine("#ffffff", {}), count)
	const white = new Color("#ffffff")
	cubes.frustumCulled = false
	for (let i = 0; i < count; i++) cubes.setColorAt(i, white)
	return cubes
}

/**
 * @param color - Its color
 * @param more - Anything else that's special about it
 * @returns Something that shines by itself, so shadows don't fall on it
 */
export function shine(color: string, more: MeshBasicMaterialParameters) {
	return new MeshBasicMaterial({ color, toneMapped: false, ...more })
}
