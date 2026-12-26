// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Cat } from "@/features/cats/cat/cat"
import type { Toy } from "@/features/cats/things/toy"
import type { CatPair, Point } from "@/features/cats/world/world"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// What two cats that get along can do together.
export enum Friendship {
	cuddle = "cuddle",
	groom = "groom",
	nuzzle = "nuzzle",
	patty = "patty",
	tag = "tag"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const firstPlaydate = 6 // The cats look around first, before they play together. In seconds.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// One cat that plays with one toy.
export class Game {
	hasHit = false // The paw already touched the toy.
	nextLeap = 0 // The cat doesn't leap at a held toy before this time.

	constructor(readonly cat: Cat, readonly toy: Toy, public end: number) {}
}

/**
 * @param cat - The cat
 * @param toy - The toy
 * @param end - When the cat gets tired of it
 * @returns The game
 */
export function newGame(cat: Cat, toy: Toy, end: number) {
	return new Game(cat, toy, end)
}

// What the cats remember about the cursor, the toys and each other.
export class Mind {
	calmUntil = 0 // The cats don't chase the cursor before this time, unless it goes far away.
	chaser: Cat | null = null
	chaserUntil = 0
	lastChase: Point = { x: -Infinity, y: -Infinity }

	friendsAfter = firstPlaydate // The cats don't look for company before this time.
	playdate: Playdate | null = null // Two cats that are getting along.

	game: Game | null = null
	playAfter = 0 // The cats don't start a new game before this time.

	peaceUntil = 0 // The cats don't fight before this time.
	standoff: Standoff | null = null // Two cats that are about to fight.

	lastNook: object | null = null // The nook that a cat already slept in.

}

/**
 * Creates an empty memory, for when the page opens.
 *
 * @returns The memory
 */
export function newMind() {
	return new Mind()
}

// Two cats that spend time together. The first one waits, and the second one comes over.
export class Playdate {
	hasMet = false

	constructor(
		public cats: CatPair,
		public kind: Friendship,
		public end: number,
		public rounds: number // How many rounds of tag are left.
	) {}
}

/**
 * @param cats - The cat that waits, and the cat that comes over
 * @param kind - What they do together
 * @param end - When they give up if they haven't met
 * @param rounds - How many rounds they run, if they play tag
 * @returns The playdate
 */
export function newPlaydate(cats: CatPair, kind: Friendship, end: number, rounds: number) {
	return new Playdate(cats, kind, end, rounds)
}

// Two cats that are about to fight.
export class Standoff {
	constructor(readonly cats: CatPair, readonly start: number) {}
}

/**
 * @param cats - The two cats
 * @param start - Since when they're angry
 * @returns The standoff
 */
export function newStandoff(cats: CatPair, start: number) {
	return new Standoff(cats, start)
}
