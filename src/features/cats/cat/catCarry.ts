// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { feet, findGap, measureDistance } from "@/features/cats/mind/catRules"
import type { Mind } from "@/features/cats/mind/mind"
import type { Perch, Point, World } from "@/features/cats/world/world"
import { limit } from "@/shared/helpers/numbers"
import { Act, actSeconds, type Cat } from "./cat"
import { jumpTo, startAct } from "./catMoves"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const dropRoom = 0.4 // Cats can be put down much closer to each other than they like.
const floorSpace = 12 // How far a perch has to be from the bottom of the screen.

// How a cat falls: how much it speeds up, in pixels, and the shortest and the longest fall, in seconds.
const fall = { gravity: 750, least: 0.15, most: 1 }
// A fall from less than this, compared to the size of a cat's picture, is too short to turn over.
const flipHeight = 0.5

const distractedSeconds = 6 // After a drop the cats care more about each other than about the cursor.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param cat - The cat
 * @param hand - Where the hand is, from the top left of the page
 * @param world - The page
 */
export function carry(cat: Cat, hand: Point, { now, size }: World) {
	if (cat.act !== Act.held) startAct(cat, Act.held, now, Infinity)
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
	startAct(cat, Act.glare, now, actSeconds[Act.glare])
	if (!perch) return
	const height = perch.top - cat.y
	const { direction } = cat
	jumpTo(cat, perch, findGap(cat, perch, cat.x - perch.left, dropRoom, world), cat, now)
	cat.isPlaced = true
	if (isStill) {
		cat.jump = null
		startAct(cat, Act.glare, now, actSeconds[Act.glare])
		return
	}
	if (!below || !cat.jump) return
	if (height > size * flipHeight) cat.act = Act.fall
	cat.direction = direction
	cat.jump.duration = limit(Math.sqrt(Math.abs(height) / fall.gravity), fall.least, fall.most)
	cat.jump.height = 0
	cat.jump.next = Act.land
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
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
