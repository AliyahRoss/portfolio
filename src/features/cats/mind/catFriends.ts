// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Act, Direction, findDirection, flipDirection, type Cat } from "@/features/cats/cat/cat"
import { goTo, jumpTo, startAct } from "@/features/cats/cat/catMoves"
import { ToyState } from "@/features/cats/things/toy"
import type { CatPair, Perch, World } from "@/features/cats/world/world"
import { findHome, isClear, isPathClear, isRestful, isUpset, keepOnPerch, measureDistance } from "./catRules"
import { Friendship, newPlaydate, type Mind, type Playdate } from "./mind"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// What cats do together. Some things happen more often than others.
const wishes = [
	Friendship.tag,
	Friendship.nuzzle,
	Friendship.patty,
	Friendship.groom,
	Friendship.tag,
	Friendship.cuddle
]
// What each of those looks like. In a game of tag they just run.
const friendlyActs = {
	[Friendship.cuddle]: Act.cuddle,
	[Friendship.groom]: Act.groom,
	[Friendship.nuzzle]: Act.nuzzle,
	[Friendship.patty]: Act.patty
}
const privateActs: readonly Act[] = [Act.bat, Act.nap, Act.wiggle] // Cats that do this don't want company.

// How long they do it, in seconds. A game of tag ends after a number of rounds instead.
const togetherSeconds = {
	[Friendship.cuddle]: 8,
	[Friendship.groom]: 4.5,
	[Friendship.nuzzle]: 3.5,
	[Friendship.patty]: 4.5,
	[Friendship.tag]: 16
}
const spareSeconds = 0.5 // They keep going a little longer than that, so that nothing else comes in between.

const askAgainSeconds = 2 // When nobody has time, a cat asks again after this many seconds.
const meetingSeconds = 10 // A cat that takes longer than this to come over isn't coming.
// After some time together the cats don't fight for a while, and later they look for company again.
const peaceSeconds = 14
const restSeconds = 9

// How close two cats sit for each thing they do together, compared to the size of their pictures.
const closeness = {
	[Friendship.cuddle]: 0.44,
	[Friendship.groom]: 0.34,
	[Friendship.nuzzle]: 0.34,
	[Friendship.patty]: 0.42,
	[Friendship.tag]: 0.62
}
// How close other cats and toys may be, compared to the size of a cat's picture.
const neighborDistance = 0.6
const toyDistance = 0.4

// How far a cat goes away afterwards, compared to the size of its picture, and for how many seconds.
const goodbyeDistance = 0.7
const goodbyeSeconds = 3

// A cat runs this far at most in a game of tag, and it needs at least this much room, compared to its picture.
const tagReach = 4
const tagRoom = 1.4
const tagRounds = 4
const tagStep = 0.2

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Lets two cats get along once in a while: they play tag or patty-cake, rub their heads together, groom each other, or
 * fall asleep side by side.
 *
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function playTogether(mind: Mind, seen: readonly Perch[], world: World, random: () => number) {
	const { playdate } = mind
	if (playdate && isOver(playdate, seen, world)) {
		sayGoodbye(playdate, seen, world)
		stopPlaydate(mind)
		mind.friendsAfter = world.now + restSeconds + random() * restSeconds
		mind.peaceUntil = Math.max(mind.peaceUntil, world.now + peaceSeconds)
	} else if (playdate) keepGoing(playdate, seen, world)
	else if (world.now >= mind.friendsAfter) invite(mind, seen, world, random)
}

/**
 * @param mind - What the cats remember
 */
export function stopPlaydate(mind: Mind) {
	if (!mind.playdate) return
	const cats = mind.playdate.cats
	for (let i = 0, len = cats.length; i < len; i++) cats[i].isFriendly = false
	mind.playdate = null
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param guest - The cat that goes
 * @param host - The cat that waits
 * @param perch - The perch the host is on
 * @param distance - How close to sit
 * @param world - The page
 * @returns Whether there's room
 */
function comeOver(guest: Cat, host: Cat, perch: Perch, distance: number, world: World) {
	const { cats, now, size, toys } = world
	const side = findDirection(host.x, guest.x)
	const [spot] = [side, flipDirection(side)]
		.map((direction) => host.spot + direction * distance)
		.filter((place) => keepOnPerch(perch, place, size) === place && isRestful(guest, perch, place, world))
		.filter((place) => !cats.find((other) => {
			const isThere = other.perch === perch.key && Math.abs(other.spot - place) < size * neighborDistance
			return isThere && other !== guest && other !== host
		}))
	if (spot === undefined) return false
	// Nobody sits down in the middle of a toy
	const toy = toys.find(({ perch: key, spot: place, state }) => {
		const distance = Math.min(Math.abs(place - spot), Math.abs(place - host.spot))
		return state === ToyState.resting && key === perch.key && distance < size * toyDistance
	})
	if (toy) return false
	if (guest.perch !== perch.key || !isPathClear(perch, guest.spot, spot, world)) {
		jumpTo(guest, perch, spot, guest, now)
		return true
	}
	runTo(guest, spot, Act.walk, now)
	return true
}

/**
 * Finds how far a cat can run along a perch without covering anything.
 *
 * @param cat - The cat
 * @param perch - The perch
 * @param side - Where it runs
 * @param world - The page
 * @returns The last free spot
 */
function findEnd(cat: Cat, perch: Perch, side: Direction, world: World) {
	const { size } = world
	let end = cat.spot
	for (let step = tagStep; step <= tagReach; step += tagStep) {
		const spot = cat.spot + side * step * size
		if (keepOnPerch(perch, spot, size) !== spot || !isClear(perch, spot, world)) return end
		end = spot
	}
	return end
}

/**
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function invite(mind: Mind, seen: readonly Perch[], world: World, random: () => number) {
	const { now, size } = world
	const free = world.cats.filter((cat) => isFree(cat, mind, seen))
	const host = free[Math.floor(random() * free.length)]
	const perch = host && seen.find(({ key }) => key === host.perch)
	if (!host || !perch) return
	const [guest] = free
		.filter((cat) => cat !== host && !cat.isPlaced && cat.outfit === host.outfit)
		.sort((a, b) => measureDistance(a, host) - measureDistance(b, host))
	const wish = wishes[Math.floor(random() * wishes.length)] || Friendship.nuzzle
	// A cat that someone put down doesn't run away
	const kind = wish === Friendship.tag && host.isPlaced ? Friendship.nuzzle : wish
	mind.friendsAfter = now + askAgainSeconds
	if (!guest || !comeOver(guest, host, perch, closeness[kind] * size, world)) return
	const cats: CatPair = [host, guest]
	for (let i = 0, len = cats.length; i < len; i++) {
		const cat = cats[i]
		cat.isChasing = false
		cat.isFriendly = true
	}
	startAct(host, Act.sit, now, meetingSeconds)
	mind.chaser = null
	mind.playdate = newPlaydate(cats, kind, now + meetingSeconds, tagRounds)
}

/**
 * Checks that a cat is in the mood for company. A cat at its own place stays there.
 *
 * @param cat - The cat
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @returns Whether it's free
 */
function isFree(cat: Cat, { game }: Mind, seen: readonly Perch[]) {
	const perch = seen.find(({ key }) => key === cat.perch)
	const isSettled = perch !== undefined && perch.outfit === cat.outfit && !cat.jump && cat.goal === null
	const isBusy = isUpset(cat) || privateActs.includes(cat.act) || (game !== null && game.cat === cat)
	return isSettled && !isBusy && !cat.isFocused && !cat.isHidden && !cat.isInNook && !findHome(cat, seen)
}

/**
 * Checks whether the time together is over, because it's late or because something happened to one of the cats.
 *
 * @param playdate - The two cats
 * @param seen - The perches on the screen
 * @param world - The page
 * @returns Whether it's over
 */
function isOver({ cats, end }: Playdate, seen: readonly Perch[], { now }: World) {
	const missing = cats.find((cat) => {
		const isSeen = seen.find(({ key }) => key === cat.perch)
		return !isSeen || isUpset(cat) || cat.isFocused || cat.isHidden
	})
	return now >= end || Boolean(missing)
}

/**
 * Decides what two cats do next. Once they're together, they turn to each other and start.
 *
 * @param playdate - The two cats
 * @param seen - The perches on the screen
 * @param world - The page
 */
function keepGoing(playdate: Playdate, seen: readonly Perch[], world: World) {
	const { cats: [host, guest], hasMet, kind } = playdate
	const { now } = world
	const perch = seen.find(({ key }) => key === host.perch)
	const isMoving = Boolean(host.jump) || Boolean(guest.jump) || host.goal !== null || guest.goal !== null
	if (isMoving || !perch) return
	if (!hasMet) playdate.end = now + togetherSeconds[kind]
	playdate.hasMet = true
	if (kind === Friendship.tag) {
		runAround(playdate, perch, world)
		return
	}
	if (hasMet) return
	host.direction = findDirection(host.spot, guest.spot)
	guest.direction = flipDirection(host.direction)
	for (let i = 0, len = playdate.cats.length; i < len; i++) {
		const cat = playdate.cats[i]
		startAct(cat, friendlyActs[kind], now, togetherSeconds[kind] + spareSeconds)
	}
}

/**
 * Plays a round of tag. The cat that was chased becomes the one that chases, and in the end they rub their heads
 * together.
 *
 * @param playdate - The two cats
 * @param perch - The perch they're on
 * @param world - The page
 */
function runAround(playdate: Playdate, perch: Perch, world: World) {
	const { cats: [chased, chasing], rounds } = playdate
	const { now, size } = world
	const side = findDirection(chased.spot, chasing.spot)
	const end = findEnd(chasing, perch, side, world)
	const hasRoom = Math.abs(end - chasing.spot) > size * tagRoom
	if (rounds > 0 && hasRoom) {
		runTo(chasing, end, Act.run, now)
		runTo(chased, end - side * size * closeness[Friendship.tag], Act.run, now)
		playdate.cats = [chasing, chased]
		playdate.rounds--
		return
	}
	const isTogether = comeOver(chasing, chased, perch, closeness[Friendship.nuzzle] * size, world)
	const seconds = isTogether ? meetingSeconds : 0
	playdate.end = now + seconds
	playdate.hasMet = false
	playdate.kind = Friendship.nuzzle
}

/**
 * @param cat - The cat
 * @param spot - The spot
 * @param act - Walk or run
 * @param now - The time
 */
function runTo(cat: Cat, spot: number, act: Act.run | Act.walk, now: number) {
	startAct(cat, act, now, Infinity)
	cat.goal = spot
	cat.isPlaced = false
}

/**
 * Sends the guest a few steps away, so that the cats have their own space again.
 *
 * @param playdate - The two cats
 * @param seen - The perches on the screen
 * @param world - The page
 */
function sayGoodbye({ cats: [host, guest] }: Playdate, seen: readonly Perch[], world: World) {
	const perch = seen.find(({ key }) => key === guest.perch)
	const cats = [host, guest]
	for (let i = 0, len = cats.length; i < len; i++) {
		const cat = cats[i]
		if (!isUpset(cat) && !cat.jump) startAct(cat, Act.sit, world.now, goodbyeSeconds)
	}
	if (!perch || isUpset(guest) || guest.jump || guest.perch !== host.perch) return
	const side = findDirection(host.spot, guest.spot)
	goTo(guest, perch, guest.x + side * world.size * goodbyeDistance, world)
}
