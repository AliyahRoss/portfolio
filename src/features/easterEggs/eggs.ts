// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type Egg = {
	/** Turns the surprise on or off. */
	isOn: boolean
	/** What the visitor reads after finding it. */
	message: string
	name: EggName
}

export type EggName = "allPets" | "binary" | "boardOrder" | "meow" | "moth" | "testPoint1" | "testPoint2"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** Every hidden surprise on the site. */
export const eggs: readonly Egg[] = [
	{
		isOn: true,
		message: "You petted all three kitties. They approve of you.",
		name: "allPets"
	},
	{
		isOn: true,
		message: "That says AR in ASCII, the code computers use for letters. Those are my initials.",
		name: "binary"
	},
	{
		isOn: true,
		message: "Buttons 1 to 6, in order. That’s a complete test of the board: all six work.",
		name: "boardOrder"
	},
	{
		isOn: true,
		message: "You called, and the kitties answered. That almost never happens.",
		name: "meow"
	},
	{
		isOn: true,
		message: "You found the moth! Engineers taped a real one into a logbook in 1947 and called it a computer bug.",
		name: "moth"
	},
	{
		isOn: true,
		message: "Test point 1: the signal looks clean.",
		name: "testPoint1"
	},
	{
		isOn: true,
		message: "Test point 2: 3.3 volts, right on target.",
		name: "testPoint2"
	}
]

/**
 * Finds a surprise that is turned on.
 *
 * @param name - Its name
 * @returns The surprise, or undefined if it's turned off
 */
export function findEgg(name?: string) {
	return eggs.find((egg) => egg.isOn && egg.name === name)
}
