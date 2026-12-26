// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Count } from "@/features/signalRun/rules/goals"
import { News } from "@/features/signalRun/rules/news"
import type { Run } from "@/features/signalRun/rules/run"
import type { Runner } from "@/features/signalRun/rules/runner"
import { Obstacle } from "./obstacle"
import { ThingKind } from "./thingKind"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const closeCall = { points: 10, room: 15, time: 0.2 } // Changing lanes this late, in seconds, and this close to it.
const size = { bottom: 0, depth: 8, halfWidth: 13, top: 60 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Too tall to jump over. Getting past at the last moment is worth something.
export class Wall extends Obstacle {
	/**
	 * @param run - The run
	 */
	protected override meet(run: Run) {
		const { runner, score } = run
		super.meet(run)
		if (this.isInWay(runner) || !this.isCloseCall(runner)) return
		runner.sinceMove = closeCall.time // So it only counts once.
		score.count(Count.closeCalls)
		run.reward({ news: News.closeCall, points: closeCall.points })
	}

	/**
	 * @param runner - The spark
	 * @returns Whether it only just got out of the way
	 */
	private isCloseCall(runner: Runner) {
		const isNear = Math.abs(runner.x - this.x) < this.size.halfWidth + closeCall.room
		return isNear && runner.sinceMove < closeCall.time && !runner.isSafe()
	}
}

/**
 * @param kind - What it is
 * @param at - How far along the road
 * @param x - How far across the road
 * @returns The wall
 */
export function newWall(kind: ThingKind, at: number, x: number) {
	return new Wall(kind, at, x, findSize(kind))
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param kind - What it is
 * @returns How much room it takes up
 */
function findSize(kind: ThingKind) {
	switch (kind) {
		case ThingKind.chip: return { ...size, depth: 12, halfWidth: 26 }
		case ThingKind.memory: return { ...size, depth: 6 }
		default: return size
	}
}
