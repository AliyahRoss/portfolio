// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry, Color, Group, InstancedMesh, Matrix4, MeshStandardMaterial } from "three"
import type { Spot } from "@/shared/models/voxels"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Cube = {
	color: string
	spot: Spot
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param cubes - Where the cubes go, and their colors
 * @param size - How large one cube is
 * @returns The cubes, drawn in one go
 */
export function createCubes(cubes: readonly Cube[], size: number) {
	const surface = new MeshStandardMaterial({ roughness: 0.85 })
	const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), surface, cubes.length)
	const paint = new Color()
	const place = new Matrix4()
	for (let i = 0, len = cubes.length; i < len; i++) {
		const { color, spot } = cubes[i]
		mesh.setColorAt(i, paint.set(color))
		mesh.setMatrixAt(i, place.makeTranslation(...spot))
	}
	mesh.castShadow = true
	mesh.frustumCulled = false
	mesh.receiveShadow = true
	mesh.scale.setScalar(size)
	return new Group().add(mesh)
}
