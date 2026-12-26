// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { News } from "@/features/signalRun/rules/news"
import type { Run } from "@/features/signalRun/rules/run"
import type { Runner } from "@/features/signalRun/rules/runner"
import { Thing } from "./thing"
import type { ThingKind } from "./thingKind"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const reach = 4 // The spark touches something this far before its edge.
const smashPoints = 10

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Something in the way of the spark.
export abstract class Obstacle extends Thing {
	private wasSeen = false // The spark got close enough to react to it.

	constructor(
		kind: ThingKind,
		at: number,
		x: number,
		readonly size: ObstacleSize
	) {
		super(kind, at, x)
	}

	/**
	 * @param run - The run
	 */
	step(run: Run) {
		const ahead = this.at - run.far
		if (run.chase.isSweeping(ahead)) run.smash(this)
		else if (Math.abs(ahead) < this.size.depth + reach) this.meet(run)
	}

	/**
	 * @param run - The run
	 * @param news - What to tell the first time that the spark is close
	 * @param time - How close it has to be, in seconds
	 */
	protected announce(run: Run, news: News, time: number) {
		if (this.wasSeen || run.getWait(this.at) >= time) return
		this.wasSeen = true
		run.tell({ news, thing: this })
	}

	/**
	 * @param runner - The spark
	 * @returns Whether the spark runs into it
	 */
	protected isInWay(runner: Runner) {
		const { bottom, halfWidth, top } = this.size
		const isLevel = runner.y < top - 1 && runner.getTop() > bottom
		return isLevel && Math.abs(runner.x - this.x) < halfWidth
	}

	/**
	 * Happens while the spark is right next to it.
	 *
	 * @param run - The run
	 */
	protected meet(run: Run) {
		const { runner, score } = run
		if (!this.isInWay(runner)) return
		const isDashing = runner.isDashing()
		if (isDashing) score.add(smashPoints)
		if (isDashing || run.hurt(null)) run.smash(this)
	}
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type ObstacleSize = {
	bottom: number
	depth: number // Measured from its middle, along the road.
	halfWidth: number
	top: number
}
