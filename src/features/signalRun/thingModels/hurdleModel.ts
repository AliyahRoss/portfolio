// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { addResistor } from "@/features/signalRun/models/boardParts"
import { newShapes } from "@/features/signalRun/models/shapes"
import type { Surfaces } from "@/features/signalRun/models/surfaces"
import { ThingKind } from "@/features/signalRun/things/thingKind"
import { newThingModel } from "./thingModel"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const height = 1.8 // How far the resistor is above the board.
const widths = { one: 22, road: 74 }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param kind - The normal resistor, or the wide one
 * @param surfaces - The surfaces
 * @returns The resistor
 */
export function newHurdleModel(kind: ThingKind, surfaces: Surfaces) {
	const shapes = newShapes()
	const width = kind === ThingKind.wideResistor ? widths.road : widths.one
	addResistor(shapes, [0, height, 0], width)
	return newThingModel(shapes.build(surfaces))
}
