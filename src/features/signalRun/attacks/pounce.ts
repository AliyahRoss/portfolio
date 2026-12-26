// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { laneWidth } from "@/features/signalRun/road/places"
import { Count } from "@/features/signalRun/rules/goals"
import type { Runner } from "@/features/signalRun/rules/runner"
import { CatName } from "@/shared/cats/catName"
import { Attack, AttackKind, type AttackSpot } from "./attack"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const pounceTimes = { landed: 0.12, locked: 0.66 } // In seconds before the spark is there.

const reach = 17

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Kaneki follows the spark with his eyes, picks its lane, and jumps.
export class Pounce extends Attack {
	readonly kind = AttackKind.pounce
	readonly kitty = CatName.kaneki

	protected override readonly count = Count.passedKaneki
	protected override readonly landsAt = pounceTimes.landed

	/**
	 * @param runner - The spark
	 * @param wait - How long until the spark is there, in seconds
	 * @returns Where he lands. At some point, he doesn't change his mind anymore.
	 */
	protected findX({ lane }: Runner, wait: number) {
		if (wait <= pounceTimes.locked) return this.x
		return lane * laneWidth
	}

	/**
	 * @param runner - The spark
	 * @param along - How far apart they are along the road
	 * @returns Whether he lands on the spark
	 */
	protected touches({ x }: Runner, along: number) {
		return along < reach && Math.abs(x - this.x) < reach
	}
}

/**
 * @param spot - Where
 * @returns The attack
 */
export function newPounce(spot: AttackSpot) {
	return new Pounce(spot)
}
