// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { laneWidth } from "@/features/signalRun/road/places"
import { Count } from "@/features/signalRun/rules/goals"
import type { Runner } from "@/features/signalRun/rules/runner"
import { CatName } from "@/shared/cats/catName"
import { limit } from "@/shared/helpers/numbers"
import { Attack, AttackKind, type AttackSpot } from "./attack"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const settledAt = 0.75 // From here on, Muffin sits still. In seconds before the spark is there.

const reach = 16
const wandering = { pace: 3.4, reach: 1.4 } // How she shuffles from lane to lane, and how many lanes far.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Muffin puts on her box, shuffles across the road, and sits down in a lane.
export class Block extends Attack {
	readonly kind = AttackKind.block
	readonly kitty = CatName.muffin

	protected override readonly count = Count.passedMuffin

	private readonly lane: number // Where she sits down.

	constructor(spot: AttackSpot) {
		super(spot)
		this.lane = spot.lane
	}

	/**
	 * @param _runner - The spark. Muffin doesn't care where it is.
	 * @param wait - How long until the spark is there, in seconds
	 * @returns Where on the road she is
	 */
	protected findX(_runner: Runner, wait: number) {
		const time = Math.max(0, wait - settledAt)
		const wander = Math.sin(time * wandering.pace) * wandering.reach * this.side
		return limit(this.lane + wander, -1, 1) * laneWidth
	}

	/**
	 * @param runner - The spark
	 * @param along - How far apart they are along the road
	 * @returns Whether the spark runs into her
	 */
	protected touches({ x }: Runner, along: number) {
		return along < reach && Math.abs(x - this.x) < reach
	}
}

/**
 * @param spot - Where
 * @returns The attack
 */
export function newBlock(spot: AttackSpot) {
	return new Block(spot)
}
