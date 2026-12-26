// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { newShapes, tones, type Shapes } from "@/features/signalRun/models/shapes"
import { Surface, type Surfaces } from "@/features/signalRun/models/surfaces"
import type { Place } from "@/features/signalRun/road/places"
import { placeLooks } from "@/features/signalRun/street/placeLooks"
import { newThingModel } from "./thingModel"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const colors = { board: "#17151d", frame: "#2f2c38", ring: "#46424f" }
const light = { surface: Surface.glow } as const
const postX = 88
const rings = { count: 5, from: 14, gap: 20 }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param place - The place that starts here
 * @param surfaces - The surfaces
 * @returns The arch with its name
 */
export function newSignModel(place: Place, surfaces: Surfaces) {
	const { glow, sign } = placeLooks[place]
	const shapes = newShapes()
	for (let side = -1; side <= 1; side += 2) addPost(shapes, side * postX, glow)
	shapes
		.box([196, 32, 16], [0, 106, 0], colors.frame, { round: 4 })
		.box([184, 22, 2], [0, 111, 8], colors.board, { round: 0.8 })
		.box([184, 1.6, 3], [0, 109, 8.4], glow, light)
		.box([184, 1.6, 3], [0, 133, 8.4], glow, light)
		.print(sign, 158, [0, 122, 9.6], "#ffffff")
	return newThingModel(shapes.build(surfaces))
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param shapes - Where to add it
 * @param x - The middle of the post
 * @param glow - The color of its lights
 */
function addPost(shapes: Shapes, x: number, glow: string) {
	shapes
		.shade(20, 24, [x, 0, 0])
		.box([18, 6, 24], [x, 0, 0], tones.ink, { round: 1.4 })
		.box([12, 116, 16], [x, 4, 0], colors.frame, { round: 2 })
	for (let i = 0; i < rings.count; i++) {
		const y = rings.from + i * rings.gap
		shapes
			.box([14, 5, 18], [x, y, 0], colors.ring, { round: 1 })
			.box([14.6, 1.4, 18.6], [x, y + 1.8, 0], glow, light)
	}
}
