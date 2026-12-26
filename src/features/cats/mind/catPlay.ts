// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Act, findDirection, flipDirection, type Cat, type Direction } from "@/features/cats/cat/cat"
import { goTo, jumpTo, startAct } from "@/features/cats/cat/catMoves"
import { hitToy, isLively } from "@/features/cats/things/catToys"
import { ToyState, type Toy } from "@/features/cats/things/toy"
import type { Perch, World } from "@/features/cats/world/world"
import { limit } from "@/shared/helpers/numbers"
import { calmRoom, chooseChaser, findCatUnder, findSpot, isUpset, measureDistance, nearestPerch } from "./catRules"
import { newGame, type Game, type Mind } from "./mind"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// How long a cat bats at a toy, and when its paw touches it, in seconds.
const batSeconds = 0.55
const pawSeconds = 0.2

// A cat leaps at a toy held higher than this, compared to its picture, and rests before the next leap. In seconds.
const leapHeight = 0.3
const leapRest = { least: 1.1, luck: 0.7 }
// How a leap goes: its seconds, the lowest one in pixels, and how far below the toy it ends.
const leapPath = { duration: 0.62, least: 30, short: 0.2 }

// How far a cat can reach with its paw, and where it stops next to a toy, compared to the size of its picture.
const reach = 0.5
const stopAt = 0.32

const gameSeconds = 9
const noticeSeconds = 1 // The cursor belongs to someone who wants to pet the cat if it moved this many seconds ago.
const restSeconds = 14 // After a game the cats leave the toys alone for a while, unless the visitor throws one.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Lets a cat play. A toy that moves draws the closest cat, which bats at it, runs after it, and leaps up when the
 * visitor holds it in the air.
 *
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function play(mind: Mind, seen: readonly Perch[], world: World, random: () => number) {
	const { cats, now, toys } = world
	if (mind.game && isOver(mind.game, world)) {
		mind.game = null
		mind.playAfter = now + restSeconds
	}
	const lively = toys.filter((other) => isLively(other, now) && isOnScreen(other, world))
	const toy = lively.find(({ state }) => state === ToyState.held) || lively[0]
	const cat = toy && chooseChaser(toy, cats)
	const isTempting = toy && (toy.state === ToyState.held || now >= mind.playAfter)
	if (!mind.game && cat && isTempting) startGame(cat, toy, mind, now)
	if (mind.game) keepPlaying(mind.game, seen, world, random)
}

/**
 * @param cat - The cat
 * @param mind - What the cats remember
 * @param world - The page
 * @returns Whether there was a toy to play with
 */
export function playAlone(cat: Cat, mind: Mind, world: World) {
	const [toy] = world.toys
		.filter((other) => other.state === ToyState.resting && isOnScreen(other, world))
		.sort((a, b) => measureDistance(a, cat) - measureDistance(b, cat))
	if (!toy || mind.game || world.now < mind.playAfter) return false
	startGame(cat, toy, mind, world.now)
	return true
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param toy - The toy
 * @param world - The page
 * @returns Whether the visitor can see it
 */
function isOnScreen({ y }: Toy, { view }: World) {
	return y > view.top && y < view.bottom
}

/**
 * Checks whether a game is over. The cat got tired or angry, the toy is gone, or someone is about to pet the cat.
 *
 * @param game - The game
 * @param world - The page
 * @returns Whether to stop
 */
function isOver({ cat, end, toy }: Game, world: World) {
	const { mouse, now } = world
	const isHeld = toy.state === ToyState.held
	// A toy that was thrown high up comes back
	const isOffScreen = toy.state === ToyState.resting && !isOnScreen(toy, world)
	const isGone = toy.state === ToyState.away || toy.state === ToyState.lost || isOffScreen
	// Right after a throw, the cursor is still where the cat is going
	const isNoticed = mouse && now >= toy.interestingUntil && now - mouse.movedAt < noticeSeconds
	const isTouched = Boolean(isNoticed) && !isHeld && findCatUnder(mouse || cat, world) === cat
	return isGone || isUpset(cat) || cat.isHidden || isTouched || (now >= end && !isHeld)
}

/**
 * @param game - The game
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function keepPlaying(game: Game, seen: readonly Perch[], world: World, random: () => number) {
	const { cat, toy } = game
	const { now, size } = world
	const isHeld = toy.state === ToyState.held
	const isBatting = cat.act === Act.bat && now < cat.actEnd
	const direction = findDirection(cat.x, toy.x)
	const isNear = Math.abs(cat.x - toy.x) < size * reach
	if (isHeld) game.end = now + gameSeconds / 2
	const isPawDown = isBatting && !game.hasHit && now - cat.actStart >= pawSeconds
	const isInReach = toy.state === ToyState.resting && toy.perch === cat.perch && isNear
	if (isPawDown) game.hasHit = true
	if (isPawDown && isInReach) hitToy(toy, direction, random)
	// While a toy flies, the cat waits to see where it lands
	if (cat.jump || isBatting || toy.state === ToyState.flying) return
	const perch = isHeld ? nearestPerch(toy, seen) : seen.find(({ key }) => key === toy.perch)
	if (!perch) return
	const height = perch.top - toy.y
	if (cat.perch !== perch.key || !isNear) {
		walkTo(game, perch, direction, world)
		return
	}
	const isAbove = isHeld && height > size * leapHeight
	if (isAbove && now >= game.nextLeap) leap(game, perch, world, random)
	if (isAbove) return
	startAct(cat, Act.bat, now, batSeconds)
	cat.direction = direction
	game.hasHit = false
}

/**
 * @param game - The game
 * @param perch - The perch the cat is on
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function leap(game: Game, perch: Perch, world: World, random: () => number) {
	const { cat, toy } = game
	const { now, size } = world
	const spot = findSpot(cat, perch, toy.x - perch.left, calmRoom, world)
	const landing = spot !== null && Math.abs(spot - cat.spot) < size ? spot : cat.spot
	const direction = findDirection(cat.x, toy.x)
	jumpTo(cat, perch, landing, cat, now)
	cat.direction = direction
	game.nextLeap = now + leapRest.least + random() * leapRest.luck
	if (!cat.jump) return
	cat.jump.duration = leapPath.duration
	cat.jump.height = limit(perch.top - toy.y - size * leapPath.short, leapPath.least, size)
}

/**
 * @param cat - The cat
 * @param toy - The toy
 * @param mind - What the cats remember
 * @param now - The time
 */
function startGame(cat: Cat, toy: Toy, mind: Mind, now: number) {
	mind.game = newGame(cat, toy, now + gameSeconds)
	if (mind.chaser === cat) mind.chaser = null
	cat.isChasing = false
}

/**
 * Sends a cat to its toy. If another cat is in the way, it goes to the other side of the toy. A cat that is already on
 * its way only gets a new direction when the toy moved a lot.
 *
 * @param game - The game
 * @param perch - The perch the toy is on, or close to
 * @param direction - Where the toy is from the cat
 * @param world - The page
 */
function walkTo(game: Game, perch: Perch, direction: Direction, world: World) {
	const { cat, toy } = game
	const { size } = world
	const isOnTheWay = cat.goal !== null && cat.perch === perch.key
	if (isOnTheWay && Math.abs((cat.goal || 0) + perch.left - toy.x) < size * reach) return
	const [spot] = [flipDirection(direction), direction]
		.map((side) => findSpot(cat, perch, toy.x + side * size * stopAt - perch.left, calmRoom, world))
		.filter((place) => place !== null)
		.filter((place) => Math.abs(place + perch.left - toy.x) < size * reach)
	if (spot === undefined) game.end = 0
	else goTo(cat, perch, perch.left + spot, world)
}
