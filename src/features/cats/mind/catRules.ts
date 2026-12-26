// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Act, type Cat } from "@/features/cats/cat/cat"
import type { Perch, Point, Wall, World } from "@/features/cats/world/world"
import { limit } from "@/shared/helpers/numbers"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// A cat's body, from its middle to each side and from its feet up, compared to the size of its picture.
const body = { height: 0.55, width: 0.25 }
export const feet = 0.645 // Where a cat's feet are in its picture, from the top.
// Where a long tail hangs: from the middle of the cat to its left and right side, and down from the perch.
const tail = { left: 0.12, length: 0.22, right: 0.32 }
// The part of a cat that the cursor can touch: a circle this far above its feet, compared to its picture.
const touch = { height: 0.22, radius: 0.36 }

// How much room cats leave when they choose where to sit, compared to the size of their pictures.
export const calmRoom = 0.8
// How much room they leave when a page is too narrow for that. Any closer, and they would fight.
export const closeRoom = 0.75
export const thingMargin = 0.24 // How far cats stay from their things, compared to the size of their pictures.

const lineGap = 2 // Text may touch a perch by this many pixels.
// A perch wider than this has room for three cats and their things, compared to the size of a cat's picture.
export const roomyWidth = 4
const safeMargin = 0.27 // How far a cat's feet stay from the end of a perch, compared to the size of its picture.
// How much of a cat has to fit on the screen above its perch, and the pixels it needs below.
const seenHeight = 0.45
const seenGap = 10

const chaseReach = 520 // How far from the cursor a perch can be before the cats ignore it.
// A perch this far above the cursor, in pixels, still counts as below it. Higher ones take more effort.
const levelGap = 20
const climbEffort = 1.6

// Where to look for a free spot, in cat sizes from the best one. The closest come first.
const nearbySteps = [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 3, -3, 4, -4]
const stride = 0.2 // A cat looks at the page this often while it plans a walk, compared to the size of its picture.

// What a cat does when it has no time for the cursor.
const upsetActs: readonly Act[] = [
	Act.fall,
	Act.land,

	Act.fight,
	Act.growl,
	Act.hiss,
	Act.sulk,

	Act.disrobe,
	Act.dress,
	Act.robe,
	Act.toss,
	Act.undress,

	Act.belly,
	Act.glare,
	Act.held
]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param mouse - Where the cursor is
 * @param cats - All the cats
 * @returns The cat, if one is free
 */
export function chooseChaser(mouse: Point, cats: readonly Cat[]): Cat | undefined {
	return cats
		.filter((cat) => !isUpset(cat) && !cat.isFocused && !cat.isFriendly && !cat.isHidden && !cat.isInNook)
		.sort((a, b) => measureDistance(a, mouse) - measureDistance(b, mouse))[0]
}

/**
 * @param mouse - Where the cursor is
 * @param world - The page
 * @returns The cat, if the cursor is on one
 */
export function findCatUnder(mouse: Point, { cats, size }: World) {
	return cats.find((cat) => {
		const middle = { x: cat.x, y: cat.y - size * touch.height }
		return !cat.isHidden && measureDistance(middle, mouse) < size * touch.radius
	})
}

/**
 * @param cat - The cat
 * @param perches - The perches to choose from
 * @returns The perch, if there is one
 */
export function findHome(cat: Cat, perches: readonly Perch[]) {
	return perches.find((perch) => perch.owner === cat.order)
}

/**
 * @param cat - The cat
 * @param perches - Every perch on the page
 * @returns The perch, unless it's gone from the page
 */
export function findPerch(cat: Cat, perches: readonly Perch[]) {
	return perches.find((perch) => perch.key === cat.perch)
}

/**
 * Finds where on a perch a cat lands when someone drops it. It only moves over for another cat.
 *
 * @param cat - The cat
 * @param perch - The perch
 * @param wanted - How far along the perch it would land
 * @param room - How far to stay from other cats, compared to the size of their pictures
 * @param world - The page
 * @returns The spot
 */
export function findGap(cat: Cat, perch: Perch, wanted: number, room: number, { cats, size }: World) {
	const free = nearbySteps
		.map((step) => keepOnPerch(perch, wanted + step * size, size))
		.find((spot) => !hasNeighbor(cat, perch, spot, size * room, cats))
	if (free === undefined) return keepOnPerch(perch, wanted, size)
	return free
}

/**
 * @param cat - The cat
 * @param perch - The perch
 * @param wanted - How far along the perch the cat wants to be
 * @param room - How far to stay from other cats, compared to the size of their pictures
 * @param world - The page
 * @returns The spot, or null if the perch has no room
 */
export function findSpot(cat: Cat, perch: Perch, wanted: number, room: number, world: World) {
	for (let i = 0, len = nearbySteps.length; i < len; i++) {
		const step = nearbySteps[i]
		const spot = keepOnPerch(perch, wanted + step * world.size, world.size)
		if (isRestful(cat, perch, spot, world) && !isTaken(cat, perch, spot, room, world)) return spot
	}
	return null
}

/**
 * @param perch - The perch
 * @param spot - How far along the perch
 * @param world - The page
 * @returns Whether nothing is behind the cat
 */
export function isClear(perch: Perch, spot: number, { size, walls }: World) {
	return isUncovered(perch, spot, size * body.width, size * body.height, walls)
}

/**
 * @param perch - The perch
 * @param world - The page
 * @returns Whether a cat fits between the perch and the top of the screen
 */
export function isInView(perch: Perch, { size, view }: World) {
	return perch.top > view.top + size * seenHeight && perch.top < view.bottom - seenGap
}

/**
 * Checks that a cat can walk along a perch without crossing any text.
 *
 * @param perch - The perch
 * @param from - Where the walk starts
 * @param to - Where the walk ends
 * @param world - The page
 * @returns Whether the whole way is clear
 */
export function isPathClear(perch: Perch, from: number, to: number, world: World) {
	const steps = Math.max(1, Math.ceil(Math.abs(to - from) / (world.size * stride)))
	for (let step = 0; step <= steps; step++)
		if (!isClear(perch, from + (to - from) * step / steps, world)) return false
	return true
}

/**
 * Checks that a cat can sit somewhere without its body or its tail covering anything.
 *
 * @param cat - The cat
 * @param perch - The perch
 * @param spot - How far along the perch
 * @param world - The page
 * @returns Whether the cat can stay there
 */
export function isRestful(cat: Cat, perch: Perch, spot: number, world: World) {
	if (!isClear(perch, spot, world)) return false
	if (!cat.traits.hasLongTail) return true
	const { size, walls } = world
	const left = perch.left + spot + size * tail.left
	const right = perch.left + spot + size * tail.right
	const bottom = perch.top + size * tail.length
	return !walls.find((wall) => {
		const isBehindTail = wall.left < right && wall.right > left && wall.top < bottom && wall.bottom > perch.top
		return isBehindTail && !wall.isPicture
	})
}

/**
 * @param perch - The perch
 * @param spot - How far along the perch
 * @param reach - Half of its width, in pixels
 * @param height - Its height
 * @param walls - What it must not cover
 * @returns Whether nothing is behind it
 */
export function isUncovered(perch: Perch, spot: number, reach: number, height: number, walls: readonly Wall[]) {
	const left = perch.left + spot - reach
	const right = perch.left + spot + reach
	const top = perch.top - height
	const bottom = perch.top - lineGap
	return !walls.find((wall) => wall.left < right && wall.right > left && wall.top < bottom && wall.bottom > top)
}

/**
 * @param cat - The cat
 * @returns Whether to leave it alone
 */
export function isUpset(cat: Cat) {
	return upsetActs.includes(cat.act)
}

/**
 * @param perch - The perch
 * @param spot - Where the cat wants to be
 * @param size - The size of the cat
 * @returns The closest spot that is safely on the perch
 */
export function keepOnPerch(perch: Perch, spot: number, size: number) {
	const margin = Math.min(size * safeMargin, perch.width / 2)
	return limit(spot, margin, perch.width - margin)
}

/**
 * @param a - One point
 * @param b - The other point
 * @returns The distance
 */
export function measureDistance(a: Point, b: Point) {
	return Math.hypot(a.x - b.x, a.y - b.y)
}

/**
 * Finds the best perch for following the cursor. Cats prefer one just under it.
 *
 * @param mouse - Where the cursor is
 * @param perches - The perches to choose from
 * @returns The perch, if one is close enough
 */
export function nearestPerch(mouse: Point, perches: readonly Perch[]): Perch | undefined {
	return perches
		.map((perch) => ({ effort: measureEffort(mouse, perch), perch }))
		.filter(({ effort }) => effort < chaseReach)
		.sort((a, b) => a.effort - b.effort)
		.map(({ perch }) => perch)[0]
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param cat - The cat that wants the spot
 * @param perch - The perch
 * @param spot - How far along the perch
 * @param distance - How far to stay from other cats
 * @param cats - All the cats
 * @returns Whether there's a cat
 */
function hasNeighbor(cat: Cat, perch: Perch, spot: number, distance: number, cats: readonly Cat[]) {
	const neighbor = cats.find((other) => {
		const place = other.goal === null ? other.spot : other.goal
		return other !== cat && other.perch === perch.key && Math.abs(place - spot) <= distance
	})
	return Boolean(neighbor)
}

/**
 * Checks whether a spot belongs to another cat, or has one on it or on the way. Bowls and the litter box need room too.
 *
 * @param cat - The cat that wants the spot
 * @param perch - The perch
 * @param spot - How far along the perch
 * @param room - How far to stay from other cats, compared to the size of their pictures
 * @param world - The page
 * @returns Whether the spot is taken
 */
function isTaken(cat: Cat, perch: Perch, spot: number, room: number, { cats, size, things }: World) {
	const thing = things.find(({ perch: key, reach, share }) => {
		return key === perch.key && Math.abs(share * perch.width - spot) < size * (reach + thingMargin)
	})
	const isForeign = perch.owner !== null && perch.owner !== cat.order
	return isForeign || Boolean(thing) || hasNeighbor(cat, perch, spot, size * room, cats)
}

/**
 * Scores how far a perch is from the cursor. A perch above the cursor counts as further away than one below it.
 *
 * @param mouse - Where the cursor is
 * @param perch - The perch
 * @returns The score. Lower is better.
 */
function measureEffort(mouse: Point, perch: Perch) {
	const across = Math.max(perch.left - mouse.x, 0, mouse.x - perch.left - perch.width)
	const down = perch.top - mouse.y
	const vertical = down < -levelGap ? -down * climbEffort : Math.abs(down)
	return across + vertical
}
