// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Every bit of chance goes through here, so a test can play the same game twice.
export class Dice {
	constructor(
		private readonly roll: () => number // Gives a number from 0 up to 1.
	) {}

	/**
	 * @param from - The lowest number
	 * @param to - The highest number
	 * @returns A number in between
	 */
	between(from: number, to: number) {
		return from + (to - from) * this.roll()
	}

	/**
	 * @param share - How likely it is, from 0 to 1
	 * @returns Whether it happens
	 */
	isLucky(share: number) {
		return this.roll() < share
	}

	/**
	 * @param list - The choices
	 * @returns One of them
	 */
	pick<Choice>(list: readonly Choice[]) {
		return list[Math.floor(this.roll() * list.length)]
	}
}

/**
 * @param roll - Gives a number from 0 up to 1
 * @returns The dice
 */
export function newDice(roll: () => number) {
	return new Dice(roll)
}
