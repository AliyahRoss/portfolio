// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Where each pin sits along one side of the chip. Traces use these to line up with the pins. */
export const chipPins = Array.from({ length: 17 }, (_, index) => 42 + index * 16)

/** The width and height of the chip's drawing. */
export const chipSize = 340
