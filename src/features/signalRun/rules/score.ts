// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { metersPerUnit } from "@/features/signalRun/road/places"
import { Count, createTally } from "./goals"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const mostStreak = 5
const streakStep = 30 // How much each step of the streak takes.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Keeps the points, the streak, and the numbers that the goals ask for.
export class Score {
	readonly tally = createTally()

	private bonus = 0
	private hurtAt = 0 // How far the spark was when it last got hurt.
	private streak = 0

	/**
	 * @param worth - What something is worth, before the streak
	 * @returns What it's worth with the streak
	 */
	add(worth: number) {
		const points = worth * this.getStreak()
		this.bonus += points
		return points
	}

	/**
	 * @param what - What just happened once more
	 */
	count(what: Count) {
		this.tally[what]++
	}

	/**
	 * @param far - How far the spark has run
	 * @returns The points so far
	 */
	getPoints(far: number) {
		return Math.floor(far * metersPerUnit) + this.bonus
	}

	/**
	 * @returns How many times each point counts
	 */
	getStreak() {
		return Math.min(mostStreak, 1 + Math.floor(this.streak / streakStep))
	}

	/**
	 * @param by - How much the streak grows
	 * @returns Whether points count more often now
	 */
	growStreak(by: number) {
		const { tally } = this
		const before = this.getStreak()
		this.streak += by
		const now = this.getStreak()
		tally[Count.streak] = Math.max(tally[Count.streak], now)
		return now > before
	}

	/**
	 * @param far - How far the spark has run
	 */
	loseStreak(far: number) {
		this.hurtAt = far
		this.streak = 0
	}

	/**
	 * @param far - How far the spark has run
	 */
	measure(far: number) {
		const { hurtAt, tally } = this
		const unhurt = Math.floor((far - hurtAt) * metersPerUnit)
		tally[Count.meters] = Math.floor(far * metersPerUnit)
		tally[Count.metersUnhurt] = Math.max(tally[Count.metersUnhurt], unhurt)
	}
}

/**
 * @returns A score of 0
 */
export function newScore() {
	return new Score()
}
