// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { limit } from "@/shared/numbers"
import type { Mind } from "./catMind"
import { jumpTo, startAct } from "./catMoves"
import { feet, findGap, measureDistance } from "./catRules"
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

/** How far a perch has to be from the bottom of the screen. */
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
 * Lets go of a cat. It falls straight down onto the first perch, turns over in the air and lands on its feet. Then it
 * stares at whoever did this, and stays there. With nothing below, it jumps to the closest perch.
 *
 * @param cat - The cat
 * @param mind - What the cats remember
 * @param world - The page
 */
export function drop(cat: Cat, mind: Mind, world: World) {
	const { isStill, now, size } = world
	const below = findBelow(cat, world)
	const perch = below || findClosest(cat, world)
	mind.calmUntil = now + distractedSeconds
	mind.lastChase = { x: cat.x, y: cat.y }
	mind.peaceUntil = 0
	// Without a perch, it looks for a place by itself
	startAct(cat, "glare", now, 1.6)
	if (!perch) return
	const height = perch.top - cat.y
	const { direction } = cat
	jumpTo(cat, perch, findGap(cat, perch, cat.x - perch.left, dropRoom, world), cat, now)
	cat.isPlaced = true
	if (isStill) {
		cat.jump = null
		startAct(cat, "glare", now, 1.6)
		return
	}
	if (!below) return
	if (height > size * flipHeight) cat.act = "fall"
	cat.direction = direction
	if (cat.jump) Object.assign(cat.jump, {
		duration: limit(Math.sqrt(Math.abs(height) / 750), 0.15, 1),
		height: 0,
		next: "land"
	})
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the first perch straight below the hand that holds a cat.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns The perch, if there is one on the screen
 */
function findBelow(cat: Cat, { perches, size, view }: World): Perch | undefined {
	const hand = cat.y - (feet - cat.traits.scruff) * size
	return perches
		.filter(({ left, width }) => cat.x >= left && cat.x <= left + width)
		.filter(({ top }) => top >= hand && top < view.bottom - floorSpace)
		.sort((a, b) => a.top - b.top)[0]
}

/**
 * Finds the perch closest to a cat. Perches on the screen come first.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns The perch, unless the page has none
 */
function findClosest(cat: Cat, { perches, view }: World): Perch | undefined {
	const seen = perches.filter(({ top }) => top > view.top && top < view.bottom - floorSpace)
	const choices = seen.length ? seen : perches
	const _measure = ({ left, top, width }: Perch) => {
		return measureDistance(cat, { x: limit(cat.x, left, left + width), y: top })
	}
	return [...choices].sort((a, b) => _measure(a) - _measure(b))[0]
}
