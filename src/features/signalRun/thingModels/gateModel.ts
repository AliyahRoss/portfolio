// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Group } from "three"
import { Print } from "@/features/signalRun/models/prints"
import { newShapes, tones, type Shapes } from "@/features/signalRun/models/shapes"
import { Surface, type Surfaces } from "@/features/signalRun/models/surfaces"
import type { Run } from "@/features/signalRun/rules/run"
import type { Thing } from "@/features/signalRun/things/thing"
import { ease } from "@/shared/helpers/numbers"
import { ThingModel } from "./thingModel"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const postX = 47 // How far the posts of a gate are from the middle of the road.

const rising = { from: 14, height: 70, to: 54 } // Behind the spark, a gate goes up, so it doesn't hit the camera.
const wireColors = ["#e0557c", "#ff9a5e", "#ffd86a", "#6dd6a0", "#5aa8ec", "#b48cff"] as const

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Something across the whole road, with room underneath.
export class GateModel extends ThingModel {
	/**
	 * @param now - The time, in seconds
	 * @param thing - The gate
	 * @param run - The run
	 */
	override draw(now: number, thing: Thing, run: Run) {
		const { position } = this.group
		super.draw(now, thing, run)
		position.y = rising.height * ease(rising.from, rising.to, position.z)
	}
}

/**
 * @param group - The model
 * @returns The gate
 */
function newGateModel(group: Group) {
	return new GateModel(group)
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param surfaces - The surfaces
 * @returns A colorful ribbon cable between two posts
 */
export function createRibbonModel(surfaces: Surfaces) {
	const shapes = newShapes()
	for (let i = 0, len = wireColors.length; i < len; i++)
		shapes.log(1.5, 92, [0, 16.4 + i * 2.7, 0], wireColors[i], Surface.plastic)
	for (let side = -1; side <= 1; side += 2) addPost(shapes, side)
	shapes.box([56, 9, 1.6], [0, 33, 0], "#ffd23c", { round: 0.6 }).print(Print.up, 52, [0, 37.4, 1.2], "#2a1410")
	return newGateModel(shapes.build(surfaces))
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param shapes - Where to add it
 * @param side - The side of the road: -1 is the left, and 1 the right
 */
function addPost(shapes: Shapes, side: number) {
	const x = side * postX
	shapes
		.shade(12, 14, [x, 0, 0])
		.box([13, 3, 14], [x, 0, 0], tones.ink, { round: 0.8 })
		.box([8, 33, 9], [x, 1, 0], "#302d38", { round: 1 })
		.box([9, 17, 6], [x - side * 2, 14.6, 0], "#4a4654", { round: 0.8 })
		.box([5, 3, 10], [x, 33, 0], tones.silver, { surface: Surface.metal })
}
