// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry } from "three"
import { hideoutX } from "@/features/signalRun/kitties/hideout"
import { perchHeight } from "@/features/signalRun/kitties/hideoutBoxes"
import { newShapes, tones } from "@/features/signalRun/models/shapes"
import { Surface, type Surfaces } from "@/features/signalRun/models/surfaces"
import type { Run } from "@/features/signalRun/rules/run"
import type { Thing } from "@/features/signalRun/things/thing"
import { ease, mix } from "@/shared/helpers/numbers"
import { ThingModel } from "./thingModel"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const fall = { from: 1.6, hop: 14, length: 0.5, x: hideoutX - 22 } // The times are in seconds.
const radius = 8
const spin = 13 // In radians per second.
const stripes = 4

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// What Muffin pushes. It falls off her boxes, then rolls down the road.
export class RollerModel extends ThingModel {
	/**
	 * @param now - The time, in seconds
	 * @param thing - The roller
	 * @param run - The run
	 */
	override draw(now: number, thing: Thing, run: Run) {
		const { group } = this
		const share = ease(0, fall.length, fall.from - run.getWait(thing.at))
		super.draw(now, thing, run)
		group.position.x = mix(fall.x, thing.x, share)
		group.position.y = mix(perchHeight + radius, radius, share ** 2) + Math.sin(share * Math.PI) * fall.hop
		group.rotation.x = now * spin
		group.visible = share > 0
	}
}

/**
 * @param surfaces - The surfaces
 * @returns The roller
 */
export function newRollerModel(surfaces: Surfaces) {
	const shapes = newShapes()
		.log(8, 21, [0, 0, 0], "#e8808e", Surface.plastic)
		.log(8.3, 2.4, [-8, 0, 0], tones.ink, Surface.plastic)
		.log(7.4, 22, [0, 0, 0], tones.silver, Surface.metal)
	for (let i = 0; i < stripes; i++) {
		const stripe = new BoxGeometry(14, 1.2, 4).translate(2, 7.8, 0).rotateX(i * Math.PI * 2 / stripes)
		shapes.add(stripe, [0, 0, 0], tones.white, Surface.plastic)
	}
	return new RollerModel(shapes.build(surfaces))
}
