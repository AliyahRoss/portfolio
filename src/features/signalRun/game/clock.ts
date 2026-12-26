// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const longestFrame = 0.1 // A longer gap between two pictures counts as this many seconds.

const hitPause = { length: 0.13, speed: 0.12 } // After a hit, time almost stops for a moment. In seconds.
const longestStep = 1 / 60 // The rules move ahead in steps that are never longer than this, in seconds.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Splits the time between two pictures into small steps, so nothing jumps over an obstacle on a slow device.
export class Clock {
	private slowLeft = 0 // How much longer time goes slowly, in seconds.

	reset() {
		this.slowLeft = 0
	}

	slowDown() {
		this.slowLeft = hitPause.length
	}

	/**
	 * @param passed - The time since the last picture, in seconds
	 * @returns The length of each step, in seconds
	 */
	split(passed: number) {
		const steps: number[] = []
		for (let left = passed; left > 0; left -= longestStep) steps.push(this.takeStep(Math.min(left, longestStep)))
		return steps
	}

	/**
	 * @param length - How long it really is, in seconds
	 * @returns How long it is in the game
	 */
	private takeStep(length: number) {
		if (this.slowLeft <= 0) return length
		this.slowLeft -= length
		return length * hitPause.speed
	}
}

/**
 * @returns The clock, at its normal speed
 */
export function newClock() {
	return new Clock()
}
