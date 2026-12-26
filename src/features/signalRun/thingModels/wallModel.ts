// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { addCapacitor, addCoil, addMemory } from "@/features/signalRun/models/boardParts"
import { Print } from "@/features/signalRun/models/prints"
import { newShapes, tones, type Shapes } from "@/features/signalRun/models/shapes"
import { Surface, type Surfaces } from "@/features/signalRun/models/surfaces"
import type { Run } from "@/features/signalRun/rules/run"
import type { Thing } from "@/features/signalRun/things/thing"
import { ThingKind } from "@/features/signalRun/things/thingKind"
import type { Dice } from "@/shared/helpers/dice"
import { ease } from "@/shared/helpers/numbers"
import { ThingModel } from "./thingModel"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const capacitorColors = ["#2f7fc4", "#c43d3a", "#2f9f78", "#8a5cc8"] as const
const chipPins = { count: 6, from: -17.5, gap: 7 }
const sinking = { from: 12, least: 0.02, to: 46 } // Behind the spark, a tall part sinks, so it doesn't hit the camera.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// A part that's too tall to jump over.
export class WallModel extends ThingModel {
	/**
	 * @param now - The time, in seconds
	 * @param thing - The wall
	 * @param run - The run
	 */
	override draw(now: number, thing: Thing, run: Run) {
		const { position, scale } = this.group
		super.draw(now, thing, run)
		scale.y = Math.max(sinking.least, 1 - ease(sinking.from, sinking.to, position.z))
	}
}

/**
 * @param kind - The part
 * @param surfaces - The surfaces
 * @param dice - The dice
 * @returns The wall
 */
export function newWallModel(kind: ThingKind, surfaces: Surfaces, dice: Dice) {
	const shapes = newShapes()
	switch (kind) {
		case ThingKind.capacitor: addCapacitor(shapes, [0, 0, 0], 10, 38, dice.pick(capacitorColors)); break
		case ThingKind.chip: addChip(shapes); break
		case ThingKind.coil: addCoil(shapes, [0, 0, 0], 9.4, 5); break
		case ThingKind.memory: shapes.place(createStick(), [0, 0, 0], Math.PI / 2); break
	}
	return new WallModel(shapes.build(surfaces))
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param shapes - Where to add a chip that's two lanes wide
 */
function addChip(shapes: Shapes) {
	const metal = { surface: Surface.metal }
	shapes
		.shade(48, 30, [0, 0, 0])
		.box([44, 13, 25], [0, 3, 0], "#2a2832", { round: 1.4 })
		.box([45.4, 1.2, 26.4], [0, 15.6, 0], "#4a4654")
		.box([43, 17, 24], [0, 16.6, 0], "#2a2832", { round: 2.2 })
		.box([35, 0.8, 17], [0, 33.4, 0], "#403d48", { round: 0.3 })
		.can(2, 0.8, [-14, 34, 5], "#a5a19c", Surface.plastic)
		.print(Print.pet, 38, [0, 25, 12.4], "#ffffff")
	for (let i = 0; i < chipPins.count; i++) {
		const x = chipPins.from + i * chipPins.gap
		shapes
			.box([4, 1.4, 4], [x, 14.6, 14.4], tones.silver, metal)
			.box([4, 14, 1.6], [x, 1.6, 16], tones.silver, metal)
			.box([4, 1.2, 4], [x, 1.8, 18], tones.silver, metal)
	}
}

/**
 * @returns A memory stick that fits in one lane
 */
function createStick() {
	const shapes = newShapes()
	addMemory(shapes, [0, 0, 0], 34, 13, "#ff8fd0")
	return shapes
}
