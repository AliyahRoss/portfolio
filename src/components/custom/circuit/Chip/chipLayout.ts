// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Where each pin sits along one side of the chip. Traces use these to line up with the pins. */
export const chipPins = Array.from({ length: 17 }, (_, index) => 42 + index * 16)

/** The test points above the chip: short traces that end in a metal ring, at two heights. */
export const chipTestPoints = Array.from({ length: 8 }, (_, index) => {
	const y = index % 2 ? -32 : -14
	return { x: 58 + index * 32, y }
})

/** The width and height of the chip's drawing. */
export const chipSize = 340
