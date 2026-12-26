// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Backstage } from "@/features/signalRun/scene/backstage"
import { Sign } from "@/features/signalRun/things/sign"
import type { Thing } from "@/features/signalRun/things/thing"
import { ThingKind } from "@/features/signalRun/things/thingKind"
import { createRibbonModel } from "./gateModel"
import { newHurdleModel } from "./hurdleModel"
import { newLightningModel } from "./lightningModel"
import { newPrizeModel } from "./prizeModel"
import { newRollerModel } from "./rollerModel"
import { newSignModel } from "./signModel"
import type { ThingModel } from "./thingModel"
import { newWallModel } from "./wallModel"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param thing - Something on the road
 * @param backstage - What's needed to make it
 * @returns A model for it
 */
export function createThingModel(thing: Thing, { dice, surfaces }: Backstage): ThingModel {
	const { kind } = thing
	if (thing instanceof Sign) return newSignModel(thing.place, surfaces)
	switch (kind) {
		case ThingKind.heart:
		case ThingKind.magnet:
		case ThingKind.shield:
		case ThingKind.yarn: return newPrizeModel(kind, surfaces)

		case ThingKind.capacitor:
		case ThingKind.chip:
		case ThingKind.coil:
		case ThingKind.memory: return newWallModel(kind, surfaces, dice)

		case ThingKind.resistor:
		case ThingKind.wideResistor: return newHurdleModel(kind, surfaces)
		case ThingKind.roller: return newRollerModel(surfaces)

		case ThingKind.lightning: return newLightningModel(surfaces, dice)
		case ThingKind.ribbon: return createRibbonModel(surfaces)

		// The bits are drawn all at once, by the field of bits.
		default: throw new Error(`There's no model for "${kind}".`)
	}
}
