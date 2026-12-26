// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { limit } from "@/shared/numbers"
import type { Mind } from "./catMind"
import { jumpTo, startAct } from "./catMoves"
import { feet, findSpot, isInView } from "./catRules"
import type { Cat, Perch, Point, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Cats can be put down much closer to each other than they like. */
const dropRoom = 0.4

/** A fall from less than this, compared to the size of a cat's picture, is too short to turn over. */
const flipHeight = 0.5

/** After a drop the cats care more about each other than about the cursor. */
const distractedSeconds = 6

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Moves a cat that someone holds by the scruff.
 *
 * @param cat - The cat
 * @param hand - Where the hand is, from the top left of the page
 * @param world - The page
 */
export function carry(cat: Cat, hand: Point, { now, size }: World) {
	if (cat.act !== "held") startAct(cat, "held", now, Infinity)
	cat.isChasing = false
	cat.isInNook = false
	cat.jump = null
	cat.perch = null
	cat.x = hand.x
	cat.y = hand.y + (feet - cat.traits.scruff) * size
}

/**
 * Lets go of a cat. It falls upside down, turns over in the air and lands on its feet on the closest perch.
 * Then it stares at whoever did this.
 *
 * @param cat - The cat
 * @param mind - What the cats remember
 * @param world - The page
 */
export function drop(cat: Cat, mind: Mind, world: World) {
	const { isStill, now } = world
	const place = findLanding(cat, world)
	mind.calmUntil = now + distractedSeconds
	mind.lastChase = { x: cat.x, y: cat.y }
	mind.peaceUntil = 0
	startAct(cat, "glare", now, 1.6)
	if (!place) return
	const { perch, spot } = place
	const height = perch.top - cat.y
	const { direction } = cat
	jumpTo(cat, perch, spot, cat, now)
	if (height > world.size * flipHeight) cat.act = "fall"
	cat.direction = direction
	if (cat.jump) Object.assign(cat.jump, {
		duration: limit(Math.sqrt(Math.abs(height) / 750), 0.15, 1),
		height: 0,
		next: "land"
	})
	if (!isStill) return
	cat.jump = null
	startAct(cat, "glare", now, 1.6)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds where a cat lands when someone lets go of it. Below the hand is better than above it.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns The perch and the spot on it, or null if there's no room anywhere on the screen
 */
function findLanding(cat: Cat, world: World) {
	const _measure = ({ left, top, width }: Perch) => {
		const across = Math.abs(cat.x - limit(cat.x, left, left + width))
		const down = top - cat.y
		const effort = down < 0 ? -down * 1.5 : down
		return across * 2 + effort
	}
	const seen = world.perches.filter((perch) => isInView(perch, world)).sort((a, b) => _measure(a) - _measure(b))
	for (const perch of seen) {
		const spot = findSpot(cat, perch, cat.x - perch.left, dropRoom, world)
		if (spot !== null) return { perch, spot }
	}
	return null
}
