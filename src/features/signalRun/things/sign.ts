// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Place, findPlace } from "@/features/signalRun/road/places"
import { Thing } from "./thing"
import { ThingKind } from "./thingKind"

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The arch with the name of the place that starts there. The spark runs right through it.
export class Sign extends Thing {
	readonly place: Place

	constructor(at: number) {
		super(ThingKind.sign, at, 0)
		this.place = findPlace(at)
	}

	// A sign only stands there.
	step() {}
}

/**
 * @param at - How far along the road
 * @returns The sign
 */
export function newSign(at: number) {
	return new Sign(at)
}
