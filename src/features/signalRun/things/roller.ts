// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { News } from "@/features/signalRun/rules/news"
import type { Run } from "@/features/signalRun/rules/run"
import { Hurdle } from "./hurdle"
import { ThingKind } from "./thingKind"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const pace = 110 // In units per second.
const seenAt = 1.6 // It starts to roll this long before the spark is there, in seconds.
const size = { bottom: 0, depth: 8, halfWidth: 13, top: 14 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// What Muffin pushes down. It rolls toward the spark.
export class Roller extends Hurdle {
	private isRolling = false

	/**
	 * @param run - The run
	 */
	override step(run: Run) {
		this.announce(run, News.rollerSeen, seenAt)
		this.isRolling = this.isRolling || run.getWait(this.at) < seenAt
		if (this.isRolling) this.at -= pace * run.passed
		super.step(run)
	}
}

/**
 * @param at - How far along the road
 * @param x - How far across the road
 * @returns The roller
 */
export function newRoller(at: number, x: number) {
	return new Roller(ThingKind.roller, at, x, size)
}
