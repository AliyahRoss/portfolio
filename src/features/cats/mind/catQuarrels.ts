// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Act, actSeconds, findDirection, flipDirection, type Cat } from "@/features/cats/cat/cat"
import { jumpTo, startAct } from "@/features/cats/cat/catMoves"
import { newFight, type CatPair, type World } from "@/features/cats/world/world"
import { calmRoom, findPerch, findSpot, isPathClear, isRestful, isUpset, keepOnPerch } from "./catRules"
import { newStandoff, type Mind } from "./mind"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// How long each part of a quarrel takes, and how long the loser sulks. In seconds.
const fightSeconds = 2.6
const growlSeconds = 1.5
const hissSeconds = 1.4
const sulkSeconds = 3

const peaceSeconds = 25 // How long the cats leave each other alone after a fight.
// How much longer the cats growl and hiss than they need to, so that nothing else comes in between.
const spareSeconds = 0.5

// How far the loser of a fight jumps, and how close a visit gets, compared to the size of a cat's picture.
const escapeDistance = 1.2
const visitDistance = 0.6
// Cats closer than this get angry, compared to the size of their pictures. It has to be less than closeRoom.
const tooClose = 0.72

// Cats that do this don't fight. A cat that was just put down stares at the visitor first.
const peacefulActs: readonly Act[] = [Act.belly, Act.glare, Act.held, Act.land]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Makes cats that are too close to each other angry. They growl, then they hiss, and then they fight. Lady doesn't need
 * a reason: she hisses at everyone who comes near her, even if they're only walking by.
 *
 * @param mind - What the cats remember
 * @param world - The page
 */
export function quarrel(mind: Mind, world: World) {
	const { fight, now } = world
	if (fight && now >= fight.end) endFight(fight.cats, mind, world)
	if (fight || now < mind.peaceUntil) return
	const pair = findAngryPair(world)
	const isPassingBy = pair && pair.find((cat) => cat.goal !== null)
	if (!pair || isPassingBy) mind.standoff = null
	if (!pair) return
	if (isPassingBy) hissAtVisitor(pair, now)
	else standOff(pair, mind, world)
}

/**
 * Sends a cat to sit right next to another one. That rarely ends well.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns Whether it went
 */
export function visit(cat: Cat, world: World) {
	const { cats, now, perches, size } = world
	const perch = findPerch(cat, perches)
	const friend = cats.find((other) => other !== cat && other.perch === cat.perch && !other.jump && !isUpset(other))
	if (!perch || !friend) return false
	const side = findDirection(friend.spot, cat.spot)
	const spot = keepOnPerch(perch, friend.spot + side * size * visitDistance, size)
	if (!isRestful(cat, perch, spot, world) || !isPathClear(perch, cat.spot, spot, world)) return false
	startAct(cat, Act.walk, now, Infinity)
	cat.goal = spot
	cat.isPlaced = false
	return true
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * Ends a fight. One cat jumps away and the other one stays, and both sulk about it. Lady never leaves.
 *
 * @param pair - The cats
 * @param mind - What the cats remember
 * @param world - The page
 */
function endFight(pair: CatPair, mind: Mind, world: World) {
	const { now, perches, size } = world
	const loser = pair[1].traits.isGrumpy ? pair[0] : pair[1]
	const winner = loser === pair[0] ? pair[1] : pair[0]
	const perch = findPerch(loser, perches)
	const side = findDirection(winner.spot, loser.spot)
	const spot = perch && findSpot(loser, perch, loser.spot + side * size * escapeDistance, calmRoom, world)
	world.fight = null
	mind.peaceUntil = now + peaceSeconds
	mind.standoff = null
	startAct(loser, Act.sulk, now, sulkSeconds)
	startAct(winner, Act.glare, now, actSeconds[Act.glare])
	if (!perch || typeof spot !== "number") return
	jumpTo(loser, perch, spot, loser, now)
	if (loser.jump) loser.jump.next = Act.glare
}

/**
 * @param pair - The cats
 */
function faceEachOther([first, second]: CatPair) {
	first.direction = findDirection(first.x, second.x)
	second.direction = flipDirection(first.direction)
}

/**
 * Finds two cats that are too close to each other. Walking by only bothers a grumpy cat.
 *
 * @param world - The page
 * @returns The cats, if there are any
 */
function findAngryPair({ cats, size }: World): CatPair | undefined {
	const _isThere = (cat: Cat) => !cat.isFriendly && !cat.isHidden && !cat.jump && !peacefulActs.includes(cat.act)
	const present = cats.filter(_isThere)
	for (let i = 0, len = present.length; i < len; i++) {
		const cat = present[i]
		const other = present.find((neighbor) => {
			const isNear = neighbor.perch === cat.perch && Math.abs(neighbor.spot - cat.spot) < size * tooClose
			const isWalking = cat.goal !== null || (neighbor.goal !== null && !cat.traits.isGrumpy)
			return neighbor !== cat && isNear && !isWalking
		})
		if (other) return [cat, other]
	}
	return undefined
}

/**
 * Lets a grumpy cat hiss at one that only walks by.
 *
 * @param pair - The cats
 * @param now - The time
 */
function hissAtVisitor(pair: CatPair, now: number) {
	const grumpy = pair.find((cat) => cat.traits.isGrumpy && cat.act !== Act.hiss)
	if (!grumpy) return
	const other = grumpy === pair[0] ? pair[1] : pair[0]
	startAct(grumpy, Act.hiss, now, hissSeconds)
	grumpy.direction = findDirection(grumpy.x, other.x)
}

/**
 * Shows that a fight is coming. Both cats face each other and growl, then they arch their backs and hiss.
 *
 * @param pair - The cats
 * @param mind - What the cats remember
 * @param world - The page
 */
function standOff(pair: CatPair, mind: Mind, world: World) {
	const { now } = world
	const isNew = !mind.standoff || !pair.includes(mind.standoff.cats[0]) || !pair.includes(mind.standoff.cats[1])
	if (isNew) mind.standoff = newStandoff(pair, now)
	const passed = mind.standoff ? now - mind.standoff.start : 0
	const act = passed < growlSeconds ? Act.growl : Act.hiss
	if (passed >= growlSeconds + hissSeconds) {
		startFight(pair, world)
		return
	}
	faceEachOther(pair)
	for (let i = 0, len = pair.length; i < len; i++) {
		const cat = pair[i]
		if (cat.act !== act) startAct(cat, act, now, growlSeconds + spareSeconds)
	}
}

/**
 * @param pair - The cats
 * @param world - The page
 */
function startFight(pair: CatPair, world: World) {
	for (let i = 0, len = pair.length; i < len; i++) startAct(pair[i], Act.fight, world.now, Infinity)
	world.fight = newFight(pair, world.now, world.now + fightSeconds)
}
