// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { News } from "@/features/signalRun/rules/news"
import type { Run } from "@/features/signalRun/rules/run"
import { Obstacle } from "./obstacle"
import type { ThingKind } from "./thingKind"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const seenAt = 1.25 // In seconds before the spark is there.
const size = { bottom: 13, depth: 5, halfWidth: 60, top: 60 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// It goes across the whole road, and only leaves room underneath.
export class Gate extends Obstacle {
	/**
	 * @param run - The run
	 */
	override step(run: Run) {
		this.announce(run, News.gateSeen, seenAt)
		super.step(run)
	}
}

/**
 * @param kind - What it is
 * @param at - How far along the road
 * @returns The gate
 */
export function newGate(kind: ThingKind, at: number) {
	return new Gate(kind, at, 0, size)
}
