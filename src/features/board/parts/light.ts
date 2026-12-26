// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Color, PointLight, type MeshLambertMaterial } from "three"
import { createVoxelMesh, type Spot, type Voxels } from "@/shared/models/voxels"
import { lightColors, type LightColor } from "./boardColors"
import { lightParts } from "./boardParts"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// How strong a light is when it's on: the light on the board around it, and the bulb itself.
const brightness = { bulb: 0.85, lamp: 72 }

// How far the light reaches, how quickly it fades on the way, and how high it is above the bulb.
const reach = { distance: 26, fade: 1.6, height: 7 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

export class Light {
	readonly bulb: ReturnType<typeof createVoxelMesh>
	readonly color: LightColor
	readonly lamp: PointLight
	readonly material: MeshLambertMaterial
	private readonly glow: Color

	constructor(color: LightColor, shape: Voxels, [x, y, z]: Spot) {
		const { glow } = lightColors[color]
		this.bulb = createVoxelMesh(shape, lightParts[color])
		this.color = color
		this.glow = new Color(glow)
		this.lamp = new PointLight(glow, 0, reach.distance, reach.fade)
		this.material = this.bulb.material
		this.bulb.position.set(x, y, z)
		this.lamp.position.set(x, y + reach.height, z)
	}

	/**
	 * @param isOn - Whether it shines
	 */
	turn(isOn: boolean) {
		const strength = Number(isOn)
		this.lamp.intensity = brightness.lamp * strength
		this.material.emissive.copy(this.glow).multiplyScalar(brightness.bulb * strength)
	}
}

/**
 * @param color - Which light it is
 * @param shape - The cubes of its bulb
 * @param at - The place of the bulb
 * @returns The light, which is off
 */
export function newLight(color: LightColor, shape: Voxels, at: Spot) {
	return new Light(color, shape, at)
}
