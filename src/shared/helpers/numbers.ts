// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Something that moves toward a goal gets there quickly at first, and then slows down. This works for any frame rate.
 *
 * @param pace - How quickly it moves. Higher is faster.
 * @param passed - The time since the last step, in seconds
 * @returns How much of the way it goes now, from 0 to 1
 */
export function catchUp(pace: number, passed: number) {
	return 1 - Math.exp(-passed * pace)
}

/**
 * @param from - When it starts
 * @param to - When it ends
 * @param time - The time now
 * @returns A number from 0 to 1
 */
export function ease(from: number, to: number, time: number) {
	const share = Math.min(1, Math.max(0, (time - from) / (to - from)))
	return share * share * (3 - 2 * share)
}

/**
 * @param value - The number
 * @param lowest - The start of the range
 * @param highest - The end of the range
 * @returns The number, or the closest end of the range if it's outside
 */
export function limit(value: number, lowest: number, highest: number) {
	return Math.min(highest, Math.max(lowest, value))
}

/**
 * @param from - The number at the start
 * @param to - The number at the end
 * @param share - How far along, from 0 to 1
 * @returns The number in between
 */
export function mix(from: number, to: number, share: number) {
	return from + (to - from) * share
}

/**
 * @param value - Any number
 * @param length - Where it starts over
 * @returns The number, from 0 up to the length
 */
export function wrap(value: number, length: number) {
	return (value % length + length) % length
}

/**
 * @param value - The number
 * @returns The number as text, such as 1,250
 */
export function writeNumber(value: number) {
	return value.toLocaleString("en-US")
}
