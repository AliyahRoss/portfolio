// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Color, PointLight, type MeshLambertMaterial } from "three"
import type { lightColors } from "./boardColors"
import { createVoxelMesh, type Spot, type Voxels } from "@/shared/voxels"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Light = {
	bulb: ReturnType<typeof createVoxelMesh>
	glow: Color
	lamp: PointLight
	material: MeshLambertMaterial
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates one light.
 *
 * @param name - Which light it is
 * @param color - The light it gives
 * @param shape - The cubes of its bulb
 * @param at - The place of the bulb
 * @returns The bulb, and what's needed to switch it
 */
export function createLight(name: keyof typeof lightColors, color: string, shape: Voxels, at: Spot): Light {
	const [x, y, z] = at
	const bulb = createVoxelMesh(shape, `${name}Light`)
	const lamp = new PointLight(color, 0, 26, 1.6)
	bulb.position.set(x, y, z)
	lamp.position.set(x, y + 7, z)
	return { bulb, glow: new Color(color), lamp, material: bulb.material }
}
