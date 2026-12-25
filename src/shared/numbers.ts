// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Keeps a number inside a range.
 *
 * @param value - The number
 * @param lowest - The start of the range
 * @param highest - The end of the range
 * @returns The number, or the closest end of the range if it's outside
 */
export function limit(value: number, lowest: number, highest: number) {
	return Math.min(highest, Math.max(lowest, value))
}
