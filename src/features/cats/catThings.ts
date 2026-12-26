// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { calmRoom, isClear, roomyWidth } from "./catRules"
import type { Perch, Thing, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const tries = 24

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type NamedThing = Thing & {
	/** Where the ground is in its picture, from the top. */
	ground: number
	name: string
	/** The size of its picture, compared to a cat's. */
	scale: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates the things that belong to the cats. Their pictures are in this order too.
 *
 * @returns The litter box and the bowls, before they have a place
 */
export function createThings(): readonly NamedThing[] {
	return [
		{ ground: 0.67, name: "litterBox", perch: null, reach: 0.41, scale: 1.3, share: 0 },
		{ ground: 0.63, name: "food", perch: null, reach: 0.14, scale: 0.95, share: 0 },
		{ ground: 0.63, name: "water", perch: null, reach: 0.14, scale: 0.95, share: 0 }
	]
}

/**
 * Gives every thing a place: the litter box at the bottom of the page, and the bowls wherever there's room. They stay
 * there until the page changes.
 *
 * @param things - The things
 * @param world - The page
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function placeThings(things: readonly NamedThing[], world: World, random: () => number) {
	const sorted = [...world.perches].sort((a, b) => b.top - a.top)
	const highest = sorted[sorted.length - 1]
	// The cats arrive on the highest perch, and all three need room there
	const bowlPerches = sorted.slice(1).filter((perch) => perch !== highest || perch.width > world.size * roomyWidth)
	for (const thing of things) {
		const perches = thing.name === "litterBox" ? sorted.slice(0, 1) : bowlPerches
		const current = perches.find(({ key }) => key === thing.perch)
		if (current && hasRoom(thing, current, thing.share, world)) continue
		thing.perch = null
		for (let attempt = 0; attempt < tries && !thing.perch; attempt++) {
			const perch = perches[Math.floor(random() * perches.length)]
			const share = random()
			const isFree = perch && hasRoom(thing, perch, share, world) && !hasCat(thing, perch, share, world)
			if (isFree) Object.assign(thing, { perch: perch.key, share })
		}
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Checks whether a cat is already there. Cats may walk past a thing later, so this only matters for a new place.
 *
 * @param thing - The thing
 * @param perch - The perch
 * @param share - How far along the perch, from 0 to 1
 * @param world - The page
 * @returns Whether a cat is there
 */
function hasCat(thing: Thing, perch: Perch, share: number, { cats, size }: World) {
	const neighbor = cats.find((cat) => {
		return cat.perch === perch.key && Math.abs(cat.spot - share * perch.width) < size * (thing.reach + 0.24)
	})
	return Boolean(neighbor)
}

/**
 * Checks that a thing would fit, without covering text or another thing.
 *
 * @param thing - The thing
 * @param perch - The perch
 * @param share - How far along the perch, from 0 to 1
 * @param world - The page
 * @returns Whether it fits
 */
function hasRoom(thing: Thing, perch: Perch, share: number, world: World) {
	const { size, things } = world
	const spot = share * perch.width
	const isShared = perch.owner === null
	const isInside = spot > size * thing.reach && spot < perch.width - size * thing.reach
	// A cat's body takes up half of its picture, and isClear expects the size of the whole picture
	const isFree = isClear(perch, spot, { ...world, size: size * thing.reach * 4 })
	const neighbor = things.find((other) => {
		const distance = Math.abs(other.share * perch.width - spot)
		return other !== thing && other.perch === perch.key && distance < size * calmRoom
	})
	return isShared && isInside && isFree && !neighbor
}
