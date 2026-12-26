// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Count } from "@/features/signalRun/rules/goals"
import { News } from "@/features/signalRun/rules/news"
import type { Run } from "@/features/signalRun/rules/run"
import { centerHeight } from "@/features/signalRun/rules/runner"
import { catchUp, mix } from "@/shared/helpers/numbers"
import { ThingKind } from "./thingKind"
import { Treasure } from "./treasure"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const magnet = { pace: 11, reach: 150 }
const points = 5

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// A 0 or a 1. Enough of them fill up a dash.
export class Bit extends Treasure {
	protected readonly reach = { across: 13, along: 12 }

	private isPulled = false // The magnet has it.

	constructor(
		at: number,
		x: number,
		readonly value: number
	) {
		super(ThingKind.bit, at, x)
	}

	/**
	 * @param run - The run
	 */
	override step(run: Run) {
		this.followMagnet(run)
		super.step(run)
	}

	/**
	 * @param run - The run
	 */
	protected give(run: Run) {
		const { runner, score } = run
		const isDashReady = runner.takeBit()
		score.count(Count.bits)
		score.add(points)
		run.tell({ news: News.bitTaken, thing: this })
		run.growStreak(1)
		if (isDashReady) run.tell({ news: News.dashReady })
	}

	/**
	 * @param run - The run
	 */
	private followMagnet({ far, passed, runner }: Run) {
		const ahead = this.at - far
		if (runner.magnetLeft > 0 && ahead > 0 && ahead < magnet.reach) this.isPulled = true
		if (!this.isPulled) return
		const share = catchUp(magnet.pace, passed)
		this.at -= ahead * share / 2
		this.x = mix(this.x, runner.x, share)
		this.y = mix(this.y, runner.y + centerHeight, share)
	}
}

/**
 * @param at - How far along the road
 * @param x - How far across the road
 * @param value - 0 or 1
 * @returns The bit
 */
export function newBit(at: number, x: number, value: number) {
	return new Bit(at, x, value)
}
