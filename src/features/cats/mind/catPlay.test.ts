// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { expect, test } from "vitest"
import { Act, type Cat } from "@/features/cats/cat/cat"
import { createToys, letGo, moveToy } from "@/features/cats/things/catToys"
import { ToyState } from "@/features/cats/things/toy"
import { createLoneMind, createWorld, moveCats, shelf } from "@/features/cats/world/testWorld"
import type { World } from "@/features/cats/world/world"
import { think } from "./catMind"
import { playAlone } from "./catPlay"
import { type Mind } from "./mind"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const half = () => 0.5

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

test("a thrown toy draws the closest cat, which walks over and bats at it", () => {
	const { toy, world } = createPlayroom()
	const mind = createLoneMind()
	Object.assign(toy, { state: ToyState.held, x: 430, y: 480 })
	letGo(toy, world.now)
	const seen = watch(world, mind, 6)
	expect(seen.acts[0]).toContain(Act.bat)
	expect(seen.acts[2]).not.toContain(Act.bat)
	expect(Math.abs(toy.x - 430)).toBeGreaterThan(60)
})

test("the cursor that just threw a toy doesn't stop the cat", () => {
	const { toy, world } = createPlayroom()
	const mind = createLoneMind()
	Object.assign(toy, { state: ToyState.held, x: 430, y: 480 })
	letGo(toy, world.now)
	world.mouse = { movedAt: world.now, x: 400, y: 460 }
	expect(watch(world, mind, 3).acts[0]).toContain(Act.bat)
})

test("a cat goes to the other side of a toy when another cat is in the way", () => {
	const { toy, world } = createPlayroom()
	const mind = createLoneMind()
	const [kaneki, lady, muffin] = world.cats
	Object.assign(lady, { spot: 900, x: 1000 })
	Object.assign(muffin, { spot: 380, x: 480 })
	Object.assign(toy, { spot: 500, x: 600 })
	playAlone(kaneki, mind, world)
	expect(watch(world, mind, 4).acts[0]).toContain(Act.bat)
})

test("a cat leaps up at a toy that is held above it", () => {
	const { toy, world } = createPlayroom()
	const [kaneki] = world.cats
	const hand = { x: kaneki.x + 20, y: 350 }
	Object.assign(toy, { hand, state: ToyState.held, ...hand })
	const seen = watch(world, createLoneMind(), 3)
	expect(seen.acts[0]).toContain(Act.jump)
	expect(seen.highest).toBeLessThan(shelf.top - 80)
	expect(toy.state).toBe(ToyState.held)
})

test("a bored cat plays with a toy that lies around, but not right after a game", () => {
	const { world } = createPlayroom()
	const [kaneki] = world.cats
	const mind = createLoneMind()
	expect(playAlone(kaneki, { ...mind, playAfter: 20 }, world)).toBe(false)
	expect(playAlone(kaneki, mind, world)).toBe(true)
	expect(mind.game).toMatchObject({ cat: kaneki })
})

test("a game ends when the cat gets angry", () => {
	const { world } = createPlayroom()
	const [kaneki] = world.cats
	const mind = createLoneMind()
	playAlone(kaneki, mind, world)
	kaneki.act = Act.hiss
	think(mind, world, half)
	expect(mind.game).toBeNull()
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The page and the toy
 */
function createPlayroom() {
	const [toy] = createToys()
	if (!toy) throw new Error("There are no toys.")
	Object.assign(toy, { perch: shelf.key, spot: 360, state: ToyState.resting, x: shelf.left + 360, y: shelf.top })
	return { toy, world: createWorld({ toys: [toy] }) }
}

/**
 * @param world - The page
 * @param mind - What the cats remember
 * @param seconds - How long
 * @returns What each cat did, and how high they jumped
 */
function watch(world: World, mind: Mind, seconds: number) {
	const acts = world.cats.map(() => new Set<Act>())
	const _write = (cat: Cat) => {
		const own = acts[cat.order]
		if (own) own.add(cat.act)
		highest = Math.min(highest, cat.y)
	}
	const [toy] = world.toys
	let highest = Infinity
	for (let step = 0; step < seconds * 60; step++) {
		world.now += 1 / 60
		if (step % 15 === 0) think(mind, world, half)
		moveCats(world, 1 / 60)
		world.cats.map(_write)
		if (toy) moveToy(toy, 1 / 60, world)
	}
	return { acts, highest }
}
