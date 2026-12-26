// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { createMind, type Mind } from "./catMind"
import { createCat } from "./catMoves"
import type { Cat, Perch, World } from "./catTypes"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type TestWorld = World & { cats: [Cat, Cat, Cat] }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** A wide perch in the middle of the screen, for tests. */
export const shelf: Perch = { key: {}, left: 100, outfit: null, owner: null, top: 500, width: 1000 }

/**
 * Creates an empty memory for tests about one cat. The others don't come over to play.
 *
 * @returns The memory
 */
export function createLoneMind(): Mind {
	return { ...createMind(), friendsAfter: Infinity }
}

/**
 * Creates a page for tests: one shelf, with all three cats sitting on it and nothing in the way.
 *
 * @param changes - Anything that should be different
 * @returns The page
 */
export function createWorld(changes: Partial<TestWorld>): TestWorld {
	return {
		cats: [seatCat(0), seatCat(1), seatCat(2)],
		fight: null,
		isNapping: false,
		isStill: false,
		isTyping: false,
		mouse: null,
		nook: null,
		now: 10,
		perches: [shelf],
		size: 200,
		things: [],
		toys: [],
		view: { bottom: 900, top: 0 },
		walls: [],
		width: 1200,
		...changes
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates a cat that is already sitting on the shelf.
 *
 * @param order - Which cat it is: 0, 1 or 2
 * @returns The cat
 */
function seatCat(order: number): Cat {
	const traits = { hasLongTail: false, isGrumpy: order === 1, scruff: 0.2 }
	const spot = 200 + order * 300
	const place = { perch: shelf.key, spot, x: shelf.left + spot, y: shelf.top }
	return { ...createCat(order, traits), ...place, actEnd: 100, isHidden: false }
}
