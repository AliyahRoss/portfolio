// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { limit } from "@/shared/numbers"
import type { Mind } from "./catMind"
import { jumpTo, startAct } from "./catMoves"
import { feet, findGap } from "./catRules"
import type { Cat, Point, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Cats can be put down much closer to each other than they like. */
const dropRoom = 0.4

/** A fall from less than this, compared to the size of a cat's picture, is too short to turn over. */
const flipHeight = 0.5

/** After a drop the cats care more about each other than about the cursor. */
const distractedSeconds = 6

/** How far a cat's feet stay from the bottom of the screen. */
const floorSpace = 12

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
 * Lets go of a cat. It falls straight down, turns over in the air and lands on its feet. Then it stares at whoever did
 * this, and stays there.
 *
 * @param cat - The cat
 * @param mind - What the cats remember
 * @param world - The page
 */
export function drop(cat: Cat, mind: Mind, world: World) {
	const { isStill, now } = world
	const { perch, spot } = findLanding(cat, world)
	mind.calmUntil = now + distractedSeconds
	mind.lastChase = { x: cat.x, y: cat.y }
	mind.peaceUntil = 0
	const height = perch.top - cat.y
	const { direction } = cat
	jumpTo(cat, perch, spot, cat, now)
	if (height > world.size * flipHeight) cat.act = "fall"
	cat.direction = direction
	cat.isPlaced = true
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
 * Finds where a cat lands when someone lets go of it: straight down, on the first thing below the hand. If there's
 * nothing below, the cat stays right where it is.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns The perch and the spot on it
 */
function findLanding(cat: Cat, world: World) {
	const { perches, size, view } = world
	const hand = cat.y - (feet - cat.traits.scruff) * size
	const [perch] = perches
		.filter(({ left, width }) => cat.x >= left && cat.x <= left + width)
		.filter(({ top }) => top >= hand && top < view.bottom - floorSpace)
		.sort((a, b) => a.top - b.top)
	if (perch) return { perch, spot: findGap(cat, perch, cat.x - perch.left, dropRoom, world) }
	const top = Math.min(cat.y, view.bottom - floorSpace)
	cat.ledge = { key: {}, left: cat.x - size, outfit: cat.outfit, owner: cat.order, top, width: size * 2 }
	return { perch: cat.ledge, spot: size }
}
