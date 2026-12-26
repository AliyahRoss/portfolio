// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group, Matrix4 } from "three"
import { createShinyCubes } from "@/features/signalRun/models/shine"
import type { Run } from "@/features/signalRun/rules/run"
import type { Dice } from "@/shared/helpers/dice"
import { wrap } from "@/shared/helpers/numbers"
import { findRush } from "./rush"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const nearest = 100 // Lights start over once they're this far behind the spark.
const pulse = { count: 28, length: 1000, rows: [43, 88] } // Signals that travel beside the road.
const streak = { count: 34, length: 700, pace: 1.3 } // Lines in the air, when it gets really fast.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Everything that shines while it flies by.
export class RoadLights {
	readonly group = new Group()

	private readonly matrix = new Matrix4()

	private readonly pulseCubes = createShinyCubes(pulse.count)
	private readonly pulses: readonly Pulse[]

	private readonly streakCubes = createShinyCubes(streak.count)
	private readonly streaks: readonly Streak[]

	constructor(
		dice: Dice,
		private readonly isCalm: boolean // Whether the visitor asked for less motion.
	) {
		this.pulses = Array.from({ length: pulse.count }, (_, index) => ({
			at: dice.between(0, pulse.length),
			speed: dice.between(60, 260),
			x: findSide(index) * dice.pick(pulse.rows)
		}))
		this.streaks = Array.from({ length: streak.count }, (_, index) => ({
			at: dice.between(0, streak.length),
			x: findSide(index) * dice.between(24, 118),
			y: dice.between(8, 100)
		}))
		this.group.add(this.pulseCubes, this.streakCubes)
	}

	/**
	 * @param run - The run
	 * @param now - The time, in seconds
	 */
	draw(run: Run, now: number) {
		const { isCalm, streakCubes } = this
		const rush = findRush(run)
		this.drawPulses(run.far, now)
		streakCubes.visible = rush > 0 && !isCalm
		if (streakCubes.visible) this.drawStreaks(run.far, rush)
	}

	/**
	 * @param far - How far the spark has run
	 * @param now - The time, in seconds
	 */
	private drawPulses(far: number, now: number) {
		const { matrix, pulseCubes, pulses } = this
		for (let i = 0, len = pulses.length; i < len; i++) {
			const { at, speed, x } = pulses[i]
			const z = nearest - wrap(at + now * speed - far, pulse.length)
			pulseCubes.setMatrixAt(i, matrix.makeScale(1.8, 1.2, 20).setPosition(x, 3.6, z))
		}
		pulseCubes.instanceMatrix.needsUpdate = true
	}

	/**
	 * @param far - How far the spark has run
	 * @param rush - How long the lines are, from 0 to 1
	 */
	private drawStreaks(far: number, rush: number) {
		const { matrix, streakCubes, streaks } = this
		for (let i = 0, len = streaks.length; i < len; i++) {
			const { at, x, y } = streaks[i]
			const z = nearest - wrap(at - far * streak.pace, streak.length)
			streakCubes.setMatrixAt(i, matrix.makeScale(0.35, 0.35, 16 + 60 * rush).setPosition(x, y, z))
		}
		streakCubes.instanceMatrix.needsUpdate = true
	}
}

/**
 * @param dice - The dice
 * @param isCalm - Whether the visitor asked for less motion
 * @returns The lights
 */
export function newRoadLights(dice: Dice, isCalm: boolean) {
	return new RoadLights(dice, isCalm)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Pulse = {
	at: number
	speed: number
	x: number
}

type Streak = {
	at: number
	x: number
	y: number
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param index - Which light it is
 * @returns -1 for the left side and 1 for the right. They take turns.
 */
function findSide(index: number) {
	return index % 2 * 2 - 1
}
