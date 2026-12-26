// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const chaseTime = 5 // In seconds.
const sweeping = { from: 60, startsAfter: 0.6, to: 230 } // The part of the road that the kitties clear.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// After the yarn is rolled, all three kitties run after it. They knock everything off the road.
export class YarnChase {
	left = 0 // How much longer it takes, in seconds.
	x = 0 // Where the yarn was rolled from.

	/**
	 * @returns How long it's been going on, in seconds
	 */
	getPassed() {
		return chaseTime - this.left
	}

	/**
	 * @returns How much of it is left, from 0 to 1
	 */
	getShare() {
		return this.left / chaseTime
	}

	/**
	 * @returns Whether the kitties are busy with the yarn
	 */
	isOn() {
		return this.left > 0
	}

	/**
	 * @param ahead - How far something is in front of the spark
	 * @returns Whether the kitties knock it off the road now
	 */
	isSweeping(ahead: number) {
		const { from, startsAfter, to } = sweeping
		return this.isOn() && this.getPassed() > startsAfter && ahead > from && ahead < to
	}

	/**
	 * @param x - Where the yarn is rolled from
	 */
	start(x: number) {
		this.left = chaseTime
		this.x = x
	}

	/**
	 * @param passed - The time since the last step, in seconds
	 */
	step(passed: number) {
		this.left = Math.max(0, this.left - passed)
	}
}

/**
 * @returns A chase that hasn't started
 */
export function newYarnChase() {
	return new YarnChase()
}
