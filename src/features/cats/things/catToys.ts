// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Direction } from "@/features/cats/cat/cat"
import { isInView, isUncovered } from "@/features/cats/mind/catRules"
import { newPlace, type Perch, type Point, type World } from "@/features/cats/world/world"
import { limit } from "@/shared/helpers/numbers"
import { ToyName, ToyState, newToy, type Toy } from "./toy"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const toyScale = 0.32 // The size of a toy's picture, compared to a cat's.
// How large a toy is at least, compared to a cat's picture: half of its width, and how tall for that width.
const smallest = 0.08
const tallness = 2.2

// How far a toy stays from the bowls and from other toys, compared to the size of a cat's picture.
const clearance = { thing: 0.2, toy: 0.6 }
const dropHeight = 20 // A toy starts this many pixels above the screen when it drops in.
const patience = 6 // When there's been no toy on the screen for this many seconds, one drops in.
const tries = 24 // How many random places to try before a toy stays away.

const bounce = 0.5 // How much of its speed a toy keeps when it bounces.
const gravity = 1900 // How much a falling toy speeds up, in pixels per second.
// How far a toy leans in the air, in degrees: for each pixel per second, and at most.
const lean = { most: 28, share: 0.04 }
const recoil = 0.6 // How much of its speed a toy keeps when it turns around on a perch.
// A toy that lands slower than this stops bouncing, and one that rolls slower stops. In pixels per second.
const slowest = { bounce: 260, roll: 14 }
const topSpeed = 1500 // Nobody can throw a toy faster than this.

const grip = 0.35 // How quickly a held toy takes over the speed of the hand, from 0 to 1.
// How hard a paw hits: to the side for a ball and for other toys, and up. The rest of it is luck.
const hit = { across: { ball: 240, least: 0.8, luck: 0.5, other: 420 }, up: { least: 170, luck: 200 } }
// How hard a click tosses a toy: up, and to a side. The rest of it is luck.
const toss = { across: 140, luck: 240, up: 620 }

const excitingSpeed = 40 // A toy that rolls faster than this makes the cats curious.
const interestSeconds = 5 // How long the cats care about a toy that the visitor let go of, in seconds.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Creates the toys. Their pictures are in this order too.
 *
 * @returns The toys, before they have a place
 */
export function createToys(): readonly Toy[] {
	return [
		newToy(ToyName.yarn, 1.1, 0.091, true),
		newToy(ToyName.mouse, 3.2, 0.054, false),
		newToy(ToyName.feather, 4.5, 0.117, false)
	]
}

/**
 * @param toy - The toy
 * @param direction - Where it goes
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function hitToy(toy: Toy, direction: Direction, random: () => number) {
	const { across, up } = hit
	const speed = toy.rolls ? across.ball : across.other
	launch(toy, direction * speed * (across.least + random() * across.luck), -up.least - random() * up.luck)
}

/**
 * Checks whether a toy is so exciting that no cat can ignore it.
 *
 * @param toy - The toy
 * @param now - The time
 * @returns Whether someone holds it or just let go of it, or it flies or rolls
 */
export function isLively({ interestingUntil, state, vx }: Toy, now: number) {
	const isMoving = state === ToyState.held || state === ToyState.flying || Math.abs(vx) > excitingSpeed
	return isMoving || now < interestingUntil
}

/**
 * Lets go of a toy. It keeps the speed of the hand, so it can be thrown.
 *
 * @param toy - The toy
 * @param now - The time
 */
export function letGo(toy: Toy, now: number) {
	toy.hand = null
	toy.interestingUntil = now + interestSeconds
	launch(toy, limit(toy.vx, -topSpeed, topSpeed), limit(toy.vy, -topSpeed, topSpeed))
}

/**
 * Moves a toy a little. This runs for every frame.
 *
 * @param toy - The toy
 * @param elapsed - The time since the last frame
 * @param world - The page
 */
export function moveToy(toy: Toy, elapsed: number, world: World) {
	const perch = world.perches.find(({ key }) => key === toy.perch)
	if (toy.state === ToyState.held && toy.hand) follow(toy, toy.hand, elapsed, world.size)
	else if (toy.state === ToyState.flying) fly(toy, elapsed, world)
	else if (toy.state === ToyState.resting && perch) roll(toy, perch, elapsed, world)
	// The perch was on another page
	else if (toy.state === ToyState.resting) toy.state = ToyState.away
}

/**
 * @param toy - The toy
 * @param hand - Where the hand is, from the top left of the page
 */
export function pickUp(toy: Toy, hand: Point) {
	toy.hand = hand
	toy.perch = null
	toy.state = ToyState.held
}

/**
 * Gives every toy that needs one a place on the page, and brings one back when the visitor hasn't seen any for a while.
 *
 * @param toys - The toys
 * @param world - The page
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function placeToys(toys: readonly Toy[], world: World, random: () => number) {
	const { isStill, now, perches, view } = world
	const seen = perches.filter((perch) => isInView(perch, world))
	for (let i = 0, len = toys.length; i < len; i++) {
		const toy = toys[i]
		const perch = perches.find(({ key }) => key === toy.perch)
		const isThere = toy.state !== ToyState.away && toy.state !== ToyState.lost
		const isVisible = isThere && toy.y > view.top && toy.y < view.bottom
		const isCovering = toy.state === ToyState.resting && perch && !toy.vx && !hasRoom(perch, toy.spot, toy, world)
		if (isVisible) toy.seenAt = now
		if (isCovering) toy.state = ToyState.away
		if (toy.state === ToyState.lost && !isStill) dropIn(toy, seen, world, random)
		else if (toy.state === ToyState.away || toy.state === ToyState.lost) layDown(toy, world, random)
	}
	const [forgotten] = [...toys].sort((a, b) => a.seenAt - b.seenAt)
	const isMissed = !toys.find(({ seenAt }) => now - seenAt < patience)
	if (forgotten && isMissed) forgotten.state = ToyState.lost
}

/**
 * @param toy - The toy
 * @param world - The page
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function tossToy(toy: Toy, { isStill, now }: World, random: () => number) {
	const side = random() < 0.5 ? Direction.left : Direction.right
	launch(toy, side * (toss.across + random() * toss.luck), -toss.up)
	toy.interestingUntil = now + interestSeconds
	// With reduced motion it's somewhere else right away
	if (isStill) toy.state = ToyState.away
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param toy - The toy
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function dropIn(toy: Toy, seen: readonly Perch[], world: World, random: () => number) {
	const place = findRoom(toy, seen, world, random)
	if (!place) return
	launch(toy, 0, 0)
	toy.seenAt = world.now
	toy.x = place.perch.left + place.spot
	toy.y = world.view.top - dropHeight
}

/**
 * @param toy - The toy
 * @param from - Where it starts
 * @param to - Where it is now
 * @param world - The page
 * @returns The perch, if there is one on the way
 */
function findFloor(toy: Toy, from: number, to: number, world: World): Perch | undefined {
	return world.perches
		.filter(({ top }) => top > from && top <= to)
		.filter((perch) => hasRoom(perch, toy.x - perch.left, toy, world))
		.sort((a, b) => a.top - b.top)[0]
}

/**
 * @param toy - The toy
 * @param perches - The perches to choose from
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 * @returns The perch and the spot on it, or null if there was no luck
 */
function findRoom(toy: Toy, perches: readonly Perch[], world: World, random: () => number) {
	const { size, things, toys } = world
	for (let attempt = 0; attempt < tries; attempt++) {
		const perch = perches[Math.floor(random() * perches.length)]
		const share = random()
		if (!perch) return null
		const spot = share * perch.width
		const thing = things.find((other) => {
			const distance = Math.abs(other.share * perch.width - spot)
			return other.perch === perch.key && distance < size * (other.reach + clearance.thing)
		})
		const neighbor = toys.find((other) => {
			return other !== toy && other.perch === perch.key && Math.abs(other.spot - spot) < size * clearance.toy
		})
		if (!thing && !neighbor && hasRoom(perch, spot, toy, world)) return newPlace(perch, spot)
	}
	return null
}

/**
 * Moves a toy through the air until it lands. It bounces off the sides of the page.
 *
 * @param toy - The toy
 * @param elapsed - The time since the last frame
 * @param world - The page
 */
function fly(toy: Toy, elapsed: number, world: World) {
	const { isStill, size, view, width } = world
	const from = toy.y
	const edge = size * toyScale / 2
	toy.vy += gravity * elapsed
	toy.x += toy.vx * elapsed
	toy.y += toy.vy * elapsed
	turn(toy, elapsed, size)
	if (toy.x < edge || toy.x > width - edge) toy.vx *= -bounce
	toy.x = limit(toy.x, edge, width - edge)
	const reach = isStill ? Infinity : toy.y
	const floor = toy.vy > 0 || isStill ? findFloor(toy, from, reach, world) : undefined
	if (floor) land(toy, floor, isStill)
	else if (toy.y > view.bottom + size) toy.state = ToyState.lost
}

/**
 * @param toy - The toy
 * @param hand - Where the hand is
 * @param elapsed - The time since the last frame
 * @param size - The size of a cat's picture
 */
function follow(toy: Toy, hand: Point, elapsed: number, size: number) {
	const y = hand.y + toy.lift * size
	if (elapsed) {
		toy.vx += ((hand.x - toy.x) / elapsed - toy.vx) * grip
		toy.vy += ((y - toy.y) / elapsed - toy.vy) * grip
	}
	toy.x = hand.x
	toy.y = y
	turn(toy, elapsed, size)
}

/**
 * Checks that a toy fits on a perch without covering text or buttons.
 *
 * @param perch - The perch
 * @param spot - How far along the perch
 * @param toy - The toy
 * @param world - The page
 * @returns Whether it fits
 */
function hasRoom(perch: Perch, spot: number, { lift }: Toy, { size, walls }: World) {
	const isOnPerch = spot >= 0 && spot <= perch.width
	const reach = size * Math.max(lift, smallest)
	return isOnPerch && isUncovered(perch, spot, reach, reach * tallness, walls)
}

/**
 * Lands a toy on a perch. A fast one bounces first.
 *
 * @param toy - The toy
 * @param perch - The perch
 * @param isStill - The visitor asked for less motion
 */
function land(toy: Toy, perch: Perch, isStill: boolean) {
	toy.y = perch.top
	if (toy.vy > slowest.bounce && !isStill) {
		toy.vy *= -bounce
		return
	}
	toy.perch = perch.key
	toy.spot = toy.x - perch.left
	toy.state = ToyState.resting
	toy.vy = 0
	if (isStill) toy.vx = 0
}

/**
 * @param toy - The toy
 * @param vx - Its speed to the right
 * @param vy - Its speed down
 */
function launch(toy: Toy, vx: number, vy: number) {
	toy.perch = null
	toy.state = ToyState.flying
	toy.vx = vx
	toy.vy = vy
}

/**
 * @param toy - The toy
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function layDown(toy: Toy, world: World, random: () => number) {
	const place = findRoom(toy, world.perches, world, random)
	if (!place) return
	const { perch, spot } = place
	toy.angle = 0
	toy.perch = perch.key
	toy.seenAt = world.now
	toy.spot = spot
	toy.state = ToyState.resting
	toy.vx = 0
	toy.vy = 0
	toy.x = perch.left + spot
	toy.y = perch.top
}

/**
 * Rolls a toy along its perch. It falls off the end if something below can catch it, and turns around if not.
 *
 * @param toy - The toy
 * @param perch - The perch
 * @param elapsed - The time since the last frame
 * @param world - The page
 */
function roll(toy: Toy, perch: Perch, elapsed: number, world: World) {
	const speed = toy.vx * Math.exp(-toy.friction * elapsed)
	const spot = toy.spot + speed * elapsed
	const isPastEnd = spot < 0 || spot > perch.width
	toy.vx = Math.abs(speed) < slowest.roll ? 0 : speed
	toy.x = perch.left + toy.spot
	toy.y = perch.top
	if (!toy.vx) return
	if (isPastEnd && findFloor({ ...toy, x: perch.left + spot }, perch.top, world.view.bottom, world)) {
		launch(toy, toy.vx, 0)
		toy.x = perch.left + spot
		return
	}
	if (hasRoom(perch, spot, toy, world)) toy.spot = spot
	else toy.vx *= -recoil
	turn(toy, elapsed, world.size)
}

/**
 * Turns a toy while it moves. A ball rolls, and everything else leans a little.
 *
 * @param toy - The toy
 * @param elapsed - The time since the last frame
 * @param size - The size of a cat's picture
 */
function turn(toy: Toy, elapsed: number, size: number) {
	const isInAir = toy.state !== ToyState.resting
	const angle = isInAir ? limit(toy.vx * lean.share, -lean.most, lean.most) : 0
	const rolled = toy.angle + toy.vx * elapsed / (toy.lift * size) * 180 / Math.PI
	toy.angle = toy.rolls ? rolled % 360 : angle
}
