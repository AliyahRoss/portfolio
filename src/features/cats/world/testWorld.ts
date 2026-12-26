// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { newCat, type Cat } from "@/features/cats/cat/cat"
import { move } from "@/features/cats/cat/catMoves"
import { newMind } from "@/features/cats/mind/mind"
import { newPerch, newWorld, type World } from "./world"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const shelf = newPerch({}, 100, 500, 1000) // A wide perch in the middle of the screen, for tests.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type TestWorld = World & { cats: [Cat, Cat, Cat] }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Creates an empty memory for tests about one cat. The others don't come over to play.
 *
 * @returns The memory
 */
export function createLoneMind() {
	const mind = newMind()
	mind.friendsAfter = Infinity
	return mind
}

/**
 * Creates a page for tests: one shelf, with all three cats sitting on it and nothing in the way.
 *
 * @param changes - Anything that should be different
 * @returns The page
 */
export function createWorld(changes: Partial<TestWorld>): TestWorld {
	const cats: TestWorld["cats"] = [seatCat(0), seatCat(1), seatCat(2)]
	const world = newWorld(cats, [], [])
	world.now = 10
	world.perches = [shelf]
	world.size = 200
	world.view = { bottom: 900, top: 0 }
	world.width = 1200
	return Object.assign(world, { cats, ...changes })
}

/**
 * @param world - The page
 * @param elapsed - The time that passes
 */
export function moveCats(world: World, elapsed: number) {
	for (let i = 0, len = world.cats.length; i < len; i++) move(world.cats[i], elapsed, world)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param order - Which cat it is: 0, 1 or 2
 * @returns The cat
 */
function seatCat(order: number) {
	const cat = newCat(order, { hasLongTail: false, isGrumpy: order === 1, scruff: 0.2 })
	cat.actEnd = 100
	cat.isHidden = false
	cat.perch = shelf.key
	cat.spot = 200 + order * 300
	cat.x = shelf.left + cat.spot
	cat.y = shelf.top
	return cat
}
