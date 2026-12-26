// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { calmRoom, isUncovered, roomyWidth, thingMargin } from "@/features/cats/mind/catRules"
import type { Perch, World } from "@/features/cats/world/world"
import { ThingName, newThing, type Thing } from "./thing"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const tallness = 2.2 // How much height a thing needs, compared to half of its width.

const tries = 24 // How many random places to try before a thing stays away.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Creates the things that belong to the cats. Their pictures are in this order too.
 *
 * @returns The litter box and the bowls, before they have a place
 */
export function createThings(): readonly Thing[] {
	return [
		newThing(ThingName.litterBox, 0.41, 0.67, 1.3),
		newThing(ThingName.food, 0.14, 0.63, 0.95),
		newThing(ThingName.water, 0.14, 0.63, 0.95)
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
export function placeThings(things: readonly Thing[], world: World, random: () => number) {
	const sorted = [...world.perches].sort((a, b) => b.top - a.top)
	const highest = sorted[sorted.length - 1]
	// The cats arrive on the highest perch, and all three need room there
	const bowlPerches = sorted.slice(1).filter((perch) => perch !== highest || perch.width > world.size * roomyWidth)
	for (let i = 0, len = things.length; i < len; i++) {
		const thing = things[i]
		const perches = thing.name === ThingName.litterBox ? sorted.slice(0, 1) : bowlPerches
		const current = perches.find(({ key }) => key === thing.perch)
		if (!current || !hasRoom(thing, current, thing.share, world)) placeThing(thing, perches, world, random)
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
		return cat.perch === perch.key && Math.abs(cat.spot - share * perch.width) < size * (thing.reach + thingMargin)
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
	const { size, things, walls } = world
	const spot = share * perch.width
	const isShared = perch.owner === null
	const reach = size * thing.reach
	const isInside = spot > reach && spot < perch.width - reach
	const isFree = isUncovered(perch, spot, reach, reach * tallness, walls)
	const neighbor = things.find((other) => {
		const distance = Math.abs(other.share * perch.width - spot)
		return other !== thing && other.perch === perch.key && distance < size * calmRoom
	})
	return isShared && isInside && isFree && !neighbor
}

/**
 * Looks for a place for one thing. Without any luck it isn't shown.
 *
 * @param thing - The thing
 * @param perches - The perches to choose from
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function placeThing(thing: Thing, perches: readonly Perch[], world: World, random: () => number) {
	thing.perch = null
	for (let attempt = 0; attempt < tries; attempt++) {
		const perch = perches[Math.floor(random() * perches.length)]
		const share = random()
		if (!perch || !hasRoom(thing, perch, share, world) || hasCat(thing, perch, share, world)) continue
		thing.perch = perch.key
		thing.share = share
		return
	}
}
