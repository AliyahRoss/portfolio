// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { limit } from "@/shared/numbers"
import { isClear, isInView } from "./catRules"
import type { Perch, Point, Toy, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The size of a toy's picture, compared to a cat's. */
export const toyScale = 0.32

/** How much of its speed a toy keeps when it bounces. */
const bounce = 0.5

const gravity = 1900

/** How long the cats care about a toy that the visitor let go of, in seconds. */
const interestSeconds = 5

/** When there's been no toy on the screen for this many seconds, one drops in. */
const patience = 6

/** Nobody can throw a toy faster than this. */
const topSpeed = 1500

const tries = 24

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
		createToy({ friction: 1.1, lift: 0.091, name: "yarn ball", rolls: true }),
		createToy({ friction: 3.2, lift: 0.054, name: "toy mouse", rolls: false }),
		createToy({ friction: 4.5, lift: 0.117, name: "feather", rolls: false })
	]
}

/**
 * Pushes a toy away, like a paw does.
 *
 * @param toy - The toy
 * @param direction - Where it goes: -1 is left and 1 is right
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function hitToy(toy: Toy, direction: -1 | 1, random: () => number) {
	const speed = toy.rolls ? 240 : 420
	launch(toy, direction * speed * (0.8 + random() * 0.5), -170 - random() * 200)
}

/**
 * Checks whether a toy is so exciting that no cat can ignore it.
 *
 * @param toy - The toy
 * @param now - The time
 * @returns Whether someone holds it or just let go of it, or it flies or rolls
 */
export function isLively({ interestingUntil, state, vx }: Toy, now: number) {
	const isMoving = state === "held" || state === "flying" || Math.abs(vx) > 40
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
	if (toy.state === "held" && toy.hand) follow(toy, toy.hand, elapsed, world.size)
	else if (toy.state === "flying") fly(toy, elapsed, world)
	else if (toy.state === "resting" && perch) roll(toy, perch, elapsed, world)
	// The perch was on another page
	else if (toy.state === "resting") toy.state = "away"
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
	for (const toy of toys) {
		const perch = perches.find(({ key }) => key === toy.perch)
		const isVisible = toy.state !== "away" && toy.state !== "lost" && toy.y > view.top && toy.y < view.bottom
		const isCovering = toy.state === "resting" && perch && !toy.vx && !hasRoom(perch, toy.spot, toy, world)
		if (isVisible) toy.seenAt = now
		if (isCovering) toy.state = "away"
		if (toy.state === "lost" && !isStill) dropIn(toy, seen, world, random)
		else if (toy.state === "away" || toy.state === "lost") layDown(toy, world, random)
	}
	const [forgotten] = [...toys].sort((a, b) => a.seenAt - b.seenAt)
	const isMissed = !toys.find(({ seenAt }) => now - seenAt < patience)
	if (forgotten && isMissed) forgotten.state = "lost"
}

/**
 * Tosses a toy up, for people who click it instead of dragging it.
 *
 * @param toy - The toy
 * @param world - The page
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function tossToy(toy: Toy, { isStill, now }: World, random: () => number) {
	const side = random() < 0.5 ? -1 : 1
	launch(toy, side * (140 + random() * 240), -620)
	toy.interestingUntil = now + interestSeconds
	// With reduced motion it's somewhere else right away
	if (isStill) toy.state = "away"
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates one toy.
 *
 * @param details - What makes it different from the others
 * @returns The toy
 */
function createToy(details: Pick<Toy, "friction" | "lift" | "name" | "rolls">): Toy {
	const place = { angle: 0, hand: null, interestingUntil: 0, perch: null, spot: 0, vx: 0, vy: 0, x: 0, y: 0 }
	return { ...details, ...place, seenAt: 0, state: "away" }
}

/**
 * Drops a toy in from the top of the screen.
 *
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
	toy.y = world.view.top - 20
}

/**
 * Finds the highest perch that a falling toy reaches.
 *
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
 * Looks for a free place, away from the bowls and the other toys.
 *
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
			return other.perch === perch.key && Math.abs(other.share * perch.width - spot) < size * (other.reach + 0.2)
		})
		const neighbor = toys.find((other) => {
			return other !== toy && other.perch === perch.key && Math.abs(other.spot - spot) < size * 0.6
		})
		if (!thing && !neighbor && hasRoom(perch, spot, toy, world)) return { perch, spot }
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
	else if (toy.y > view.bottom + size) toy.state = "lost"
}

/**
 * Moves a toy to the hand that holds it, and remembers how fast the hand is.
 *
 * @param toy - The toy
 * @param hand - Where the hand is
 * @param elapsed - The time since the last frame
 * @param size - The size of a cat's picture
 */
function follow(toy: Toy, hand: Point, elapsed: number, size: number) {
	const y = hand.y + toy.lift * size
	if (elapsed) {
		toy.vx += ((hand.x - toy.x) / elapsed - toy.vx) * 0.35
		toy.vy += ((y - toy.y) / elapsed - toy.vy) * 0.35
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
function hasRoom(perch: Perch, spot: number, { lift }: Toy, world: World) {
	const isOnPerch = spot >= 0 && spot <= perch.width
	// Half of the toy's width is a quarter of the picture that isClear expects
	return isOnPerch && isClear(perch, spot, { ...world, size: world.size * Math.max(lift, 0.08) * 4 })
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
	if (toy.vy > 260 && !isStill) {
		toy.vy *= -bounce
		return
	}
	toy.perch = perch.key
	toy.spot = toy.x - perch.left
	toy.state = "resting"
	toy.vy = 0
	if (isStill) toy.vx = 0
}

/**
 * Sends a toy into the air.
 *
 * @param toy - The toy
 * @param vx - Its speed to the right
 * @param vy - Its speed down
 */
function launch(toy: Toy, vx: number, vy: number) {
	Object.assign(toy, { perch: null, state: "flying", vx, vy })
}

/**
 * Lays a toy down somewhere on the page.
 *
 * @param toy - The toy
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function layDown(toy: Toy, world: World, random: () => number) {
	const place = findRoom(toy, world.perches, world, random)
	if (!place) return
	const { perch, spot } = place
	const position = { x: perch.left + spot, y: perch.top }
	Object.assign(toy, { ...position, angle: 0, perch: perch.key, seenAt: world.now, spot, state: "resting", vx: 0, vy: 0 })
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
	toy.vx = Math.abs(speed) < 14 ? 0 : speed
	toy.x = perch.left + toy.spot
	toy.y = perch.top
	if (!toy.vx) return
	if (isPastEnd && findFloor({ ...toy, x: perch.left + spot }, perch.top, world.view.bottom, world)) {
		launch(toy, toy.vx, 0)
		toy.x = perch.left + spot
		return
	}
	if (hasRoom(perch, spot, toy, world)) toy.spot = spot
	else toy.vx *= -0.6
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
	const isInAir = toy.state !== "resting"
	const lean = isInAir ? limit(toy.vx * 0.04, -28, 28) : 0
	const rolled = toy.angle + toy.vx * elapsed / (toy.lift * size) * 180 / Math.PI
	toy.angle = toy.rolls ? rolled % 360 : lean
}
