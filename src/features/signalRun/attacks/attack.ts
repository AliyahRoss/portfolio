// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Count } from "@/features/signalRun/rules/goals"
import { News } from "@/features/signalRun/rules/news"
import type { Run } from "@/features/signalRun/rules/run"
import type { Runner } from "@/features/signalRun/rules/runner"
import type { CatName } from "@/shared/cats/catName"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

export enum AttackKind {
	block = "block", // Muffin shuffles around in her box, then sits down in a lane.
	pounce = "pounce", // Kaneki jumps on the lane that the spark is in.
	push = "push", // Muffin pushes something onto the road. She does no harm herself.
	slam = "slam", // Lady's paw lies across the road.
	swipe = "swipe" // Lady's paw is up in the air, across the road.
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const heardAt = 1.5 // How long before an attack its kitty meows, in seconds.
const pastAfter = 17 // From this far behind the spark, an attack has missed.
const points = { dodged: 25, dashedThrough: 50 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// A kitty that wants to play with the spark. Each kind of attack is its own class.
export abstract class Attack {
	abstract readonly kind: AttackKind
	abstract readonly kitty: CatName

	readonly at: number // How far along the road it happens.
	readonly side: number // The side of the road it starts from: -1 is the left, and 1 the right.

	hasLanded = false
	isOver = false // It hit the spark, or missed it.
	wasHeard = false
	x = 0 // Where on the road the kitty is, or will land.

	protected readonly count: Count | null = null // What the run counts when the spark gets past.
	protected readonly landsAt: number = 0.3 // In seconds before the spark is there.

	constructor({ at, side }: AttackSpot) {
		this.at = at
		this.side = side
	}

	/**
	 * @param run - The run
	 */
	step(run: Run) {
		const { far, runner } = run
		const wait = run.getWait(this.at)
		this.x = this.findX(runner, wait)
		this.announce(run, wait)
		if (this.isOver) return
		if (this.touches(runner, Math.abs(far - this.at))) this.hit(run)
		else if (far - this.at > pastAfter) this.miss(run)
	}

	/**
	 * @param runner - The spark
	 * @param wait - How long until the spark is there, in seconds
	 * @returns Where on the road the kitty is now, or will land
	 */
	protected abstract findX(runner: Runner, wait: number): number

	/**
	 * @param runner - The spark
	 * @param along - How far apart they are along the road
	 * @returns Whether the kitty can reach the spark right now
	 */
	protected abstract touches(runner: Runner, along: number): boolean

	/**
	 * @param run - The run
	 * @param wait - How long until the spark is there, in seconds
	 */
	private announce(run: Run, wait: number) {
		if (!this.wasHeard && wait < heardAt) {
			this.wasHeard = true
			run.tell({ attack: this, news: News.attackHeard })
		}
		if (!this.hasLanded && wait < this.landsAt) {
			this.hasLanded = true
			run.tell({ attack: this, news: News.attackLanded })
		}
	}

	/**
	 * @param run - The run
	 */
	private hit(run: Run) {
		if (!run.runner.isDashing()) {
			this.isOver = run.hurt(this)
			return
		}
		this.isOver = true
		run.score.count(Count.zoomedThrough)
		run.reward({ attack: this, news: News.attackZoomed, points: points.dashedThrough })
	}

	/**
	 * @param run - The run
	 */
	private miss(run: Run) {
		this.isOver = true
		if (!this.count || run.runner.isSafe()) return
		run.score.count(this.count)
		run.reward({ attack: this, news: News.attackMissed, points: points.dodged })
	}
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type AttackSpot = {
	at: number // How far along the road.
	lane: number // The lane it ends in, for Muffin.
	side: number // The side of the road it starts from.
}
