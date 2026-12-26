// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

export enum EggName {
	allPets = "allPets", // All three cats were petted.
	binary = "binary", // The numbers at the bottom of every page.
	boardOrder = "boardOrder", // The board's buttons were pressed in order.
	meow = "meow", // Someone typed meow.
	moth = "moth",
	testPoint1 = "testPoint1",
	testPoint2 = "testPoint2"
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Egg = {
	isOn: boolean // Turns the surprise on or off.
	message: string // What the visitor reads after finding it.
	name: EggName
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

// Every hidden surprise on the site.
export const eggs: readonly Egg[] = [
	{
		isOn: true,
		message: "You petted all three kitties. They approve of you.",
		name: EggName.allPets
	},
	{
		isOn: true,
		message: "That says AR in ASCII, the code computers use for letters. Those are my initials.",
		name: EggName.binary
	},
	{
		isOn: true,
		message: "Buttons 1 to 6, in order. That’s a complete test of the board: all six work.",
		name: EggName.boardOrder
	},
	{
		isOn: true,
		message: "You called, and the kitties answered. That almost never happens.",
		name: EggName.meow
	},
	{
		isOn: true,
		message: "You found the moth! Engineers taped a real one into a logbook in 1947 and called it a computer bug.",
		name: EggName.moth
	},
	{
		isOn: true,
		message: "Test point 1: the signal looks clean.",
		name: EggName.testPoint1
	},
	{
		isOn: true,
		message: "Test point 2: 3.3 volts, right on target.",
		name: EggName.testPoint2
	}
]

/**
 * @param name - Its name
 * @returns The surprise, or undefined if it's turned off
 */
export function findEgg(name?: string) {
	return eggs.find((egg) => egg.isOn && egg.name === name)
}
