// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// What belongs to the cats. The page elements use these names too.
export enum ThingName {
	food = "food",
	litterBox = "litterBox",
	water = "water"
}

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Room on a perch that something takes up.
export class Space {
	perch: object | null = null // The page element it's on.
	share = 0 // How far along the perch it is, from 0 to 1.

	constructor(
		readonly reach: number // Half of its width, compared to the size of a cat's picture.
	) {}
}

/**
 * @param perch - The page element it's on
 * @param share - How far along the perch it is, from 0 to 1
 * @param reach - Half of its width, compared to the size of a cat's picture
 * @returns The space
 */
export function newSpace(perch: object, share: number, reach: number) {
	const space = new Space(reach)
	space.perch = perch
	space.share = share
	return space
}

// Something that belongs to the cats, like a bowl.
export class Thing extends Space {
	constructor(
		readonly name: ThingName,
		reach: number,
		readonly ground: number, // Where the ground is in its picture, from the top.
		readonly scale: number // The size of its picture, compared to a cat's.
	) {
		super(reach)
	}
}

/**
 * @param name - What it is
 * @param reach - Half of its width, compared to the size of a cat's picture
 * @param ground - Where the ground is in its picture, from the top
 * @param scale - The size of its picture, compared to a cat's
 * @returns The thing
 */
export function newThing(name: ThingName, reach: number, ground: number, scale: number) {
	return new Thing(name, reach, ground, scale)
}
