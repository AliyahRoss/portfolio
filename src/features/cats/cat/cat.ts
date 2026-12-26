// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Point } from "@/features/cats/world/world"
import { Outfit } from "@/shared/cats/outfit"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// What a cat can do. The styles and the sprite sheet know most of these too.
export enum Act {
	loaf = "loaf",
	nap = "nap",
	sit = "sit",
	stretch = "stretch",
	wash = "wash",

	climb = "climb",
	fall = "fall",
	jump = "jump",
	land = "land",
	run = "run",
	walk = "walk",

	bat = "bat",
	wiggle = "wiggle",

	cuddle = "cuddle",
	groom = "groom",
	nuzzle = "nuzzle",
	patty = "patty",

	fight = "fight",
	growl = "growl",
	hiss = "hiss",
	sulk = "sulk",

	disrobe = "disrobe",
	dress = "dress",
	robe = "robe",
	toss = "toss",
	undress = "undress",

	belly = "belly",
	glare = "glare",
	held = "held"
}

// The numbers can be used to calculate: a step to the left makes x smaller.
export enum Direction {
	left = -1,
	right = 1
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// How long a cat usually does something, in seconds.
export const actSeconds = {
	[Act.loaf]: 4.5,
	[Act.nap]: 9,
	[Act.sit]: 4,
	[Act.stretch]: 1.8,
	[Act.wash]: 4.5,

	[Act.belly]: 2.6,
	[Act.glare]: 1.6,
	[Act.land]: 0.32,
	[Act.sulk]: 2.6,
	[Act.wiggle]: 0.9
}

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Every distance is in pixels from the top left of the page, and every time is in seconds.
export class Cat {
	act = Act.sit
	actEnd = 0
	actStart = 0
	direction = Direction.right
	jump: Jump | null = null

	goal: number | null = null // Where on the perch the cat is walking to.
	isInNook = false // The cat sleeps in the small place that the page has for one cat.
	isPlaced = false // Someone put the cat here, so it stays, even in front of text.
	missed = 0 // How many times in a row the cat noticed its perch was off the screen.
	perch: object | null = null // The page element the cat sits on.
	spot = 0 // How far along the perch the cat is, measured from the perch's left end.

	scale = 1 // How large the cat is, compared to its normal size. It's smaller in a nook.
	x = 0
	y = 0

	isHidden = true // There's nowhere to sit, so the cat isn't shown.
	outfit = Outfit.none // What the cat wears or feels. It changes when the cat gets to a place with another outfit.

	isChasing = false
	isFocused = false // Someone reached this cat with the keyboard, so it waits to be petted.
	isFriendly = false // It's busy with another cat that it gets along with.

	constructor(
		readonly order: number, // Tells the cats apart: 0, 1 or 2.
		readonly traits: Traits
	) {}
}

/**
 * @param order - Which cat it is: 0, 1 or 2
 * @param traits - What makes it different from the others
 * @returns The cat
 */
export function newCat(order: number, traits: Traits) {
	return new Cat(order, traits)
}

// A jump, a climb or a fall.
export class Jump {
	next: keyof typeof actSeconds = Act.sit // What the cat does after it lands.

	constructor(
		readonly from: Point,
		readonly start: number,
		public duration: number,
		public height: number // How far it rises above a straight line.
	) {}
}

/**
 * @param from - Where it starts
 * @param start - When it starts
 * @param duration - How long it takes
 * @param height - How far it rises above a straight line
 * @returns The jump
 */
export function newJump(from: Point, start: number, duration: number, height: number) {
	return new Jump({ x: from.x, y: from.y }, start, duration, height)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// What makes each cat different.
export type Traits = {
	hasLongTail: boolean // The tail hangs below the perch when the cat sits.
	isGrumpy: boolean // Gets angry when another cat comes too close.
	scruff: number // Where people pick the cat up, from the top of its picture.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param from - Where it starts, from left to right
 * @param to - Where it ends
 * @returns The direction. The same place counts as right.
 */
export function findDirection(from: number, to: number) {
	const direction = to < from ? Direction.left : Direction.right
	return direction
}

/**
 * @param direction - A direction
 * @returns The other one
 */
export function flipDirection(direction: Direction) {
	const flipped = direction === Direction.right ? Direction.left : Direction.right
	return flipped
}
