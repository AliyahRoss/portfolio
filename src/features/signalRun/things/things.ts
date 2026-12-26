// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { newBit } from "./bit"
import { newGate } from "./gate"
import { newHurdle } from "./hurdle"
import { newPrize } from "./prize"
import { newRoller } from "./roller"
import { newSign } from "./sign"
import type { Thing } from "./thing"
import { ThingKind } from "./thingKind"
import { newWall } from "./wall"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param kind - What it is
 * @param at - How far along the road
 * @param x - How far across the road
 * @returns The thing, on the ground
 */
export function createThing(kind: ThingKind, at: number, x: number): Thing {
	switch (kind) {
		case ThingKind.bit: return newBit(at, x, 0)
		case ThingKind.sign: return newSign(at)

		case ThingKind.heart:
		case ThingKind.magnet:
		case ThingKind.shield:
		case ThingKind.yarn: return newPrize(kind, at, x)

		case ThingKind.capacitor:
		case ThingKind.chip:
		case ThingKind.coil:
		case ThingKind.memory: return newWall(kind, at, x)

		case ThingKind.resistor:
		case ThingKind.wideResistor: return newHurdle(kind, at, x)
		case ThingKind.roller: return newRoller(at, x)

		case ThingKind.lightning:
		case ThingKind.ribbon: return newGate(kind, at)
	}
}
