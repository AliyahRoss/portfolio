// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Cat } from "@/features/cats/cat/cat"
import type { Space } from "@/features/cats/things/thing"
import type { Toy } from "@/features/cats/things/toy"
import { Outfit } from "@/shared/cats/outfit"

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Two cats in a cloud of dust.
export class Fight {
	constructor(readonly cats: CatPair, readonly start: number, readonly end: number) {}
}

/**
 * @param cats - The two cats
 * @param start - When it starts
 * @param end - When it ends
 * @returns The fight
 */
export function newFight(cats: CatPair, start: number, end: number) {
	return new Fight(cats, start, end)
}

// A small place where one cat can sleep, like the space inside a letter.
export class Nook {
	constructor(
		readonly key: object,
		readonly size: number, // The size of a cat's picture that fits.
		readonly x: number,
		readonly y: number
	) {}
}

/**
 * @param key - The page element
 * @param size - The size of a cat's picture that fits
 * @param x - Its middle, from the left of the page
 * @param y - Its bottom, from the top of the page
 * @returns The nook
 */
export function newNook(key: object, size: number, x: number, y: number) {
	return new Nook(key, size, x, y)
}

// The top edge of something a cat can sit on.
export class Perch {
	outfit = Outfit.none // What cats wear or feel here.
	owner: number | null = null // The number of the only cat that may sit here, if it belongs to one.

	constructor(readonly key: object, readonly left: number, readonly top: number, readonly width: number) {}
}

/**
 * @param key - The page element
 * @param left - Its left end, from the left of the page
 * @param top - Its height, from the top of the page
 * @param width - Its width
 * @returns The perch
 */
export function newPerch(key: object, left: number, top: number, width: number) {
	return new Perch(key, left, top, width)
}

// A spot on a perch.
export class Place {
	constructor(readonly perch: Perch, readonly spot: number) {}
}

/**
 * @param perch - The perch
 * @param spot - How far along the perch
 * @returns The place
 */
export function newPlace(perch: Perch, spot: number) {
	return new Place(perch, spot)
}

// What the cats know about the page.
export class World {
	nook: Nook | null = null
	perches: readonly Perch[] = []
	size = 0 // The width and height of a cat's picture.
	view = { bottom: 0, top: 0 } // The part of the page on the screen.
	walls: readonly Wall[] = []
	width = 0 // The width of the page.

	isNapping = false
	isStill = false // The visitor asked for less motion.
	isTyping = false
	mouse: Mouse | null = null

	fight: Fight | null = null
	now = 0

	constructor(readonly cats: readonly Cat[], readonly things: readonly Space[], readonly toys: readonly Toy[]) {}
}

/**
 * @param cats - The cats on it
 * @param things - The things that belong to the cats
 * @param toys - Their toys
 * @returns The page, before it's measured
 */
export function newWorld(cats: readonly Cat[], things: readonly Space[], toys: readonly Toy[]) {
	return new World(cats, things, toys)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type Box = { bottom: number, left: number, right: number, top: number }

export type CatPair = readonly [Cat, Cat]

export type Mouse = Point & { movedAt: number }

export type Point = { x: number, y: number }

// Something a cat's body must not cover. A tail may hang over a picture, but never over text.
export type Wall = Box & { isPicture: boolean }
