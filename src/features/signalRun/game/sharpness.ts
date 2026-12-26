// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const checkedFrames = 90 // It decides once it has seen this many pictures.
const longestFrame = 0.2 // Anything slower was a pause, and says nothing about the device. In seconds.
const slowFrame = 0.0215 // About 46 pictures per second.

const least = 0.75
const step = 0.7
const helped = 0.93 // Fewer pixels helped if a picture takes less than this share of the time it took before.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Keeps slow devices smooth: first with fewer pixels, then without shadows.
export class Sharpness {
	hasShadows = true
	value: number // How many real pixels there are for each one.

	private isSettled = false

	private average = 0 // How long a picture took before the last change, in seconds.
	private count = 0
	private total = 0

	constructor(
		private readonly best: number
	) {
		this.value = best
	}

	/**
	 * @param passed - How long the last picture took, in seconds
	 * @returns Whether something changed
	 */
	check(passed: number) {
		if (this.isSettled || passed > longestFrame) return false
		this.count++
		this.total += passed
		if (this.count < checkedFrames) return false
		const average = this.total / this.count
		this.count = 0
		this.total = 0
		return this.decide(average)
	}

	/**
	 * @param average - How long a picture takes, in seconds
	 * @returns Whether something changed
	 */
	private decide(average: number) {
		// Some browsers never draw more than 30 pictures per second. Fewer pixels don't help there.
		const isUseless = this.average > 0 && average > this.average * helped
		if (isUseless) {
			this.hasShadows = true
			this.isSettled = true
			this.value = this.best
			return true
		}
		if (average < slowFrame) return false
		this.average = average
		if (this.value > least) {
			this.value = Math.max(least, this.value * step)
			return true
		}
		this.isSettled = !this.hasShadows
		this.hasShadows = false
		return true
	}
}

/**
 * @param best - How many real pixels there are for each one on a fast device
 * @returns The sharpness
 */
export function newSharpness(best: number) {
	return new Sharpness(best)
}
