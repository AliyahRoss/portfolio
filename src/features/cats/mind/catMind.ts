// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Act, actSeconds, findDirection, type Cat } from "@/features/cats/cat/cat"
import { changeClothes, isChanging } from "@/features/cats/cat/catClothes"
import { goTo, jumpTo, startAct } from "@/features/cats/cat/catMoves"
import { newSpace } from "@/features/cats/things/thing"
import { ToyState } from "@/features/cats/things/toy"
import { newPlace, type Perch, type Place, type World } from "@/features/cats/world/world"
import { Outfit } from "@/shared/cats/outfit"
import { playTogether, stopPlaydate } from "./catFriends"
import { play, playAlone } from "./catPlay"
import { quarrel, visit } from "./catQuarrels"
import {
	calmRoom,
	closeRoom,
	chooseChaser,
	findCatUnder,
	findHome,
	findPerch,
	findSpot,
	isInView,
	isRestful,
	isUpset,
	measureDistance,
	nearestPerch,
	roomyWidth
} from "./catRules"
import type { Mind } from "./mind"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// How likely each thing is that a bored cat does, from 0 to 1. The rest is for playing and stretching.
const chances = { loaf: 0.6, nap: 0.45, pose: 0.8, visit: 0.92, wash: 0.35 }
const nookSeconds = 30 // How long a cat sleeps in the nook, if nobody wakes it up.
// A cat sits for at least this many seconds. The rest of it is luck.
const sitSeconds = { least: 3, luck: 4, posing: 4 }

// A cat stops this far from the cursor, compared to the size of its picture, and another one follows it later.
const chaseDistance = 0.62
const chaserSeconds = 5

// The cats ignore a cursor that hasn't moved for this many seconds, and later they get sleepy.
const mouseSeconds = 1.6
const sleepySeconds = 9

// After a chase the cats stay calm this long, unless the cursor goes further than calmReach.
const calmReach = 260
const calmSeconds = 3.5

// How far outside the screen a cat comes in, in pixels. The cats don't all come from the same place.
const entrance = { above: 60, apart: 60, below: 110, nearTop: 90 }
const favoriteSpot = { apart: 0.3, first: 0.2 } // Each cat likes a different part of a perch, from 0 to 1.
const patience = 3 // How many times in a row a cat can lose sight of its perch before it comes back to the visitor.
const toyReach = 0.18 // How much room a toy needs, compared to the size of a cat's picture.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Lets every cat decide what to do next. This runs a few times a second.
 *
 * @param mind - What the cats remember
 * @param world - The page
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function think(mind: Mind, world: World, random: () => number) {
	fillNook(mind, world, random)
	if (world.isNapping || world.isStill) {
		world.fight = null
		mind.game = null
		mind.standoff = null
		stopPlaydate(mind)
		settle(world)
		return
	}
	const seen = world.perches.filter((perch) => isInView(perch, world))
	quarrel(mind, world)
	playTogether(mind, seen, world, random)
	play(mind, seen, world, random)
	chase(mind, seen, world)
	for (let i = 0, len = world.cats.length; i < len; i++) decide(world.cats[i], mind, seen, world, random)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * Brings a cat back to the part of the page on the screen. It jumps in from the edge it's closest to.
 *
 * @param cat - The cat
 * @param perch - The perch it's on, if that still exists
 * @param seen - The perches on the screen
 * @param world - The page
 */
function bringBack(cat: Cat, perch: Perch | undefined, seen: readonly Perch[], world: World) {
	cat.missed++
	if (perch && cat.missed < patience) return
	const place = findQuietPlace(cat, seen, world)
	if (!place && !perch) hide(cat)
	if (!place) return
	const isAbove = Boolean(perch) && cat.y < world.view.top + entrance.nearTop
	const edge = isAbove ? world.view.top - entrance.above : world.view.bottom + entrance.below
	const isOnScreen = !cat.isHidden && cat.y > world.view.top && cat.y < world.view.bottom
	// It climbs in from the edge, or jumps if that's not far
	const from = isOnScreen ? cat : { x: place.perch.left + place.spot + (cat.order - 1) * entrance.apart, y: edge }
	jumpTo(cat, place.perch, place.spot, from, world.now)
}

/**
 * Sends one cat after the cursor. It stops beside it, never on top of it.
 * A cat with the cursor on it waits, because someone is about to pet it.
 *
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @param world - The page
 */
function chase(mind: Mind, seen: readonly Perch[], world: World) {
	const { isTyping, mouse, now, size, toys } = world
	// A cat at home stays there, and so does one that someone put down
	const cats = world.cats.filter((cat) => {
		const isStaying = cat.isPlaced || Boolean(findHome(cat, seen))
		return !isStaying && (!mind.game || cat !== mind.game.cat)
	})
	// The others would only be in the way of the cat that plays with the visitor
	const isWithToy = Boolean(toys.find((toy) => toy.state === ToyState.held || now < toy.interestingUntil))
	if (!mouse || isTyping || isWithToy || now - mouse.movedAt > mouseSeconds) return
	const touched = findCatUnder(mouse, world)
	const isPlaying = mind.game !== null && mind.game.cat === touched
	const isPassing = touched && touched.goal !== null && !isPlaying && !touched.isFriendly
	if (isPassing) startAct(touched, Act.sit, now, actSeconds[Act.sit])
	if (touched) return
	if (now < mind.calmUntil && measureDistance(mouse, mind.lastChase) < calmReach) return
	const perch = nearestPerch(mouse, seen)
	if (!perch) return
	const isReady = mind.chaser && cats.includes(mind.chaser) && chooseChaser(mouse, [mind.chaser])
	if (!isReady || now > mind.chaserUntil) {
		mind.chaser = chooseChaser(mouse, cats) || null
		mind.chaserUntil = now + chaserSeconds
	}
	const { chaser } = mind
	if (!chaser || chaser.jump) return
	const side = findDirection(mouse.x, chaser.x)
	goTo(chaser, perch, mouse.x + side * size * chaseDistance, world)
	chaser.isChasing = chaser.goal !== null
	mind.calmUntil = now + calmSeconds
	mind.lastChase = { x: mouse.x, y: mouse.y }
}

/**
 * Picks what a cat does when nothing is going on. Once in a while it plays, or goes to see another cat. Hungry cats
 * and scholars mostly keep doing that.
 *
 * @param cat - The cat
 * @param isStaying - Whether it should stay where it is
 * @param mind - What the cats remember
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function chooseAct(cat: Cat, isStaying: boolean, mind: Mind, world: World, random: () => number) {
	const { mouse, now } = world
	const roll = random()
	const isPosing = cat.outfit === Outfit.hungry || cat.outfit === Outfit.scholar
	const isSocial = !isStaying && roll > chances.visit && now > mind.peaceUntil
	const isQuiet = !mouse || now - mouse.movedAt > sleepySeconds
	if (cat.act === Act.glare) startAct(cat, Act.sulk, now, actSeconds[Act.sulk])
	else if (cat.act !== Act.sit) startAct(cat, Act.sit, now, sitSeconds.least + roll * sitSeconds.luck)
	else if (isPosing && roll < chances.pose) startAct(cat, Act.sit, now, sitSeconds.posing + roll * sitSeconds.luck)
	else if (isSocial && visit(cat, world)) return
	else if (isQuiet && roll < chances.nap) startAct(cat, Act.nap, now, actSeconds[Act.nap])
	else if (roll < chances.wash) startAct(cat, Act.wash, now, actSeconds[Act.wash])
	else if (roll < chances.loaf) startAct(cat, Act.loaf, now, actSeconds[Act.loaf])
	else if (!isStaying && playAlone(cat, mind, world)) return
	else startAct(cat, Act.stretch, now, actSeconds[Act.stretch])
}

/**
 * @param cat - The cat
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function decide(cat: Cat, mind: Mind, seen: readonly Perch[], world: World, random: () => number) {
	if (cat.jump || cat.act === Act.fight || cat.act === Act.held || cat.act === Act.land) return
	if (cat.isInNook && isNookQuiet(cat, world)) return
	cat.isInNook = false
	const perch = findPerch(cat, world.perches)
	const isSeen = perch && (isInView(perch, world) || (cat.isPlaced && isOnScreen(perch, world)))
	if (!perch || !isSeen) {
		bringBack(cat, perch, seen, world)
		return
	}
	cat.missed = 0
	const isPlaying = mind.game !== null && mind.game.cat === cat
	const isDressing = isChanging(cat) && world.now < cat.actEnd
	if (cat.goal !== null || cat.isFriendly || isDressing) return
	const home = findHome(cat, seen)
	const isAway = home && home.key !== perch.key && !cat.isPlaced && !isPlaying && !isUpset(cat)
	if (home && isAway) goTo(cat, home, home.left + home.width / 2, world)
	if (cat.jump) return
	if (!isPlaying && (isChanging(cat) || !isUpset(cat))) changeClothes(cat, perch, world.now)
	const isInTheWay = !cat.isPlaced && !isRestful(cat, perch, cat.spot, world)
	const isStaying = cat.isPlaced || Boolean(home)
	if (cat.act !== Act.belly && isInTheWay) moveAside(cat, perch, seen, world)
	// Only the nap button and reduced motion make an act last forever, so this cat was just woken up.
	else if (cat.actEnd === Infinity) startAct(cat, Act.stretch, world.now, actSeconds[Act.stretch])
	else if (world.now >= cat.actEnd && !cat.isFocused && !isPlaying) chooseAct(cat, isStaying, mind, world, random)
}

/**
 * Puts a random cat to sleep in the nook when a page with one opens.
 *
 * @param mind - What the cats remember
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function fillNook(mind: Mind, { cats, nook, now, size, view }: World, random: () => number) {
	if (!nook || nook.key === mind.lastNook) return
	mind.lastNook = nook.key
	const free = cats.filter((cat) => cat.act !== Act.held)
	const cat = free[Math.floor(random() * free.length)]
	if (!cat || nook.y < view.top || nook.y > view.bottom) return
	startAct(cat, Act.nap, now, nookSeconds)
	cat.isHidden = false
	cat.isInNook = true
	cat.jump = null
	cat.perch = null
	cat.scale = nook.size / size
	cat.x = nook.x
	cat.y = nook.y
}

/**
 * Finds the first perch in a list with room for a cat. Cats keep their distance if they can, and sit closer together
 * if they have to.
 *
 * @param cat - The cat
 * @param perches - The perches, best first
 * @param x - Where the cat would like to be, measured from the left of the page
 * @param world - The page
 * @returns The perch and the spot on it, or null if they're all full
 */
function findPlace(cat: Cat, perches: readonly Perch[], x: number, world: World) {
	const _search = (room: number): Place | null => {
		for (let i = 0, len = perches.length; i < len; i++) {
			const perch = perches[i]
			const spot = findSpot(cat, perch, x - perch.left, room, world)
			if (spot !== null) return newPlace(perch, spot)
		}
		return null
	}

	return _search(calmRoom) || _search(closeRoom)
}

/**
 * Finds a place on the perch with the fewest cats. Each cat likes a different part of it.
 *
 * @param cat - The cat
 * @param perches - The perches to choose from
 * @param world - The page
 * @returns The perch and the spot on it, or null if they're all full
 */
function findQuietPlace(cat: Cat, perches: readonly Perch[], world: World) {
	const _countCats = (perch: Perch) => world.cats.filter((other) => other.perch === perch.key).length
	const sorted = [...perches].sort((a, b) => _countCats(a) - _countCats(b) || a.top - b.top)
	const favorite = favoriteSpot.first + favoriteSpot.apart * cat.order
	const _search = (room: number): Place | null => {
		for (let i = 0, len = sorted.length; i < len; i++) {
			const perch = sorted[i]
			const page = room === calmRoom ? withToys(perch, world) : world
			const spot = findSpot(cat, perch, perch.width * favorite, room, page)
			if (spot !== null) return newPlace(perch, spot)
		}
		return null
	}

	return _search(calmRoom) || _search(closeRoom)
}

/**
 * Takes a cat off the page until there's somewhere to sit.
 *
 * @param cat - The cat
 */
function hide(cat: Cat) {
	cat.isHidden = true
	cat.perch = null
}

/**
 * Checks whether the cat in the nook can keep sleeping. Petting it wakes it up.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns Whether it stays
 */
function isNookQuiet({ actEnd }: Cat, { nook, now, view }: World) {
	const isSeen = nook !== null && nook.y > view.top && nook.y < view.bottom
	return isSeen && now < actEnd && actEnd !== Infinity
}

/**
 * Checks that a perch is on the screen, even if a cat on it would stick out at the top.
 *
 * @param perch - The perch
 * @param world - The page
 * @returns Whether the visitor can see it
 */
function isOnScreen({ top }: Perch, { view }: World) {
	return top > view.top && top < view.bottom
}

/**
 * Moves a cat that ended up in front of something, for example because the page changed.
 *
 * @param cat - The cat
 * @param perch - The perch it's on
 * @param seen - The perches on the screen
 * @param world - The page
 */
function moveAside(cat: Cat, perch: Perch, seen: readonly Perch[], world: World) {
	const others = [...world.perches].sort((a, b) => Math.abs(a.top - perch.top) - Math.abs(b.top - perch.top))
	const place = findPlace(cat, [perch, ...seen, ...others], cat.x, world)
	if (place) jumpTo(cat, place.perch, place.spot, cat, world.now)
	else hide(cat)
}

/**
 * Keeps every cat still, asleep or sitting. A cat with nowhere to sit is moved without a jump.
 *
 * @param world - The page
 */
function settle(world: World) {
	const { cats, isNapping, isStill, nook, now, perches } = world
	const act = isNapping ? Act.nap : Act.sit
	for (let i = 0, len = cats.length; i < len; i++) {
		const cat = cats[i]
		const isBusy = Boolean(cat.jump) && !isStill
		const isReacting = cat.act !== Act.fight && isUpset(cat) && now < cat.actEnd
		if (isBusy || isReacting) continue
		if (cat.isInNook && nook && cat.act === Act.nap) {
			cat.actEnd = Infinity
			continue
		}
		if (cat.isInNook && nook) {
			startAct(cat, Act.nap, now, Infinity)
			continue
		}
		cat.isInNook = false
		const perch = findPerch(cat, perches)
		cat.goal = null
		cat.jump = null
		const isFine = perch && (cat.isPlaced || isRestful(cat, perch, cat.spot, world))
		if (!isFine) sitSomewhere(cat, world)
		if (cat.act !== act) startAct(cat, act, now, Infinity)
		cat.actEnd = Infinity
		const place = findPerch(cat, perches)
		if (place) cat.outfit = place.outfit
	}
}

/**
 * Puts a cat on a free perch right away, on the screen if possible.
 *
 * @param cat - The cat
 * @param world - The page
 */
function sitSomewhere(cat: Cat, world: World) {
	const seen = world.perches.filter((perch) => isInView(perch, world))
	const place = findQuietPlace(cat, seen, world) || findQuietPlace(cat, world.perches, world)
	if (!place) {
		hide(cat)
		return
	}
	cat.isHidden = false
	cat.isPlaced = false
	cat.perch = place.perch.key
	cat.spot = place.spot
}

/**
 * Makes cats treat the toys on a perch like bowls, so that nobody sits down on one. A narrow perch has no room for
 * that.
 *
 * @param perch - The perch
 * @param world - The page
 * @returns The page for the cat that is looking for a place
 */
function withToys(perch: Perch, world: World): World {
	if (perch.width < world.size * roomyWidth) return world
	const toys = world.toys
		.filter(({ perch: key, state }) => state === ToyState.resting && key === perch.key)
		.map(({ spot }) => newSpace(perch.key, spot / perch.width, toyReach))
	return { ...world, things: [...world.things, ...toys] }
}
