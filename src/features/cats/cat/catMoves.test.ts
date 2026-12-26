// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { expect, test } from "vitest"
import { createWorld, shelf } from "@/features/cats/world/testWorld"
import type { World } from "@/features/cats/world/world"
import { Act, type Cat } from "./cat"
import { goTo, move, pet } from "./catMoves"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param cat - The cat
 * @param world - The page
 * @param seconds - How long
 */
function play(cat: Cat, world: World, seconds: number) {
	for (let frame = 0; frame < seconds * 60; frame++) {
		world.now += 1 / 60
		move(cat, 1 / 60, world)
	}
}

test("a cat walks a short way and runs a long way", () => {
	const world = createWorld({})
	const [first, middle, last] = world.cats
	middle.perch = null
	goTo(first, shelf, 420, world)
	expect(first.act).toBe(Act.walk)
	goTo(last, shelf, 600, world)
	expect(last.act).toBe(Act.run)
	play(last, world, 2)
	expect(last).toMatchObject({ act: Act.sit, direction: -1, goal: null, spot: 500 })
})

test("a cat jumps over text instead of walking across it", () => {
	const world = createWorld({ walls: [{ bottom: 480, isPicture: false, left: 440, right: 460, top: 460 }] })
	const [cat, middle] = world.cats
	middle.perch = null
	cat.spot = 100
	goTo(cat, shelf, 540, world)
	expect(cat.act).toBe(Act.jump)
})

test("a jump rises, then lands exactly on the perch", () => {
	const high = { ...shelf, key: {}, top: 300 }
	const world = createWorld({ perches: [shelf, high] })
	const [cat] = world.cats
	goTo(cat, high, 700, world)
	play(cat, world, 0.3)
	expect(cat.y).toBeLessThan(400)
	play(cat, world, 1)
	expect(cat).toMatchObject({ act: Act.sit, jump: null, perch: high.key, x: 700, y: 300 })
})

test("a cat climbs when no cat could jump that high", () => {
	const high = { ...shelf, key: {}, top: 100 }
	const world = createWorld({ perches: [shelf, high] })
	const [cat] = world.cats
	goTo(cat, high, 300, world)
	expect(cat.act).toBe(Act.climb)
	play(cat, world, 0.4)
	expect(cat.y).toBeLessThan(500)
	expect(cat.y).toBeGreaterThan(100)
	play(cat, world, 2)
	expect(cat).toMatchObject({ act: Act.sit, jump: null, perch: high.key, y: 100 })
})

test("a cat whose perch disappears during a jump doesn't get stuck in the air", () => {
	const high = { ...shelf, key: {}, top: 300 }
	const world = createWorld({ perches: [shelf, high] })
	const [cat] = world.cats
	goTo(cat, high, 700, world)
	play(cat, { ...world, perches: [shelf] }, 0.1)
	expect(cat.jump).toBeNull()
})

test("petting stops a walk, but not a jump", () => {
	const world = createWorld({})
	const [cat] = world.cats
	goTo(cat, shelf, 420, world)
	pet(cat, world.now)
	expect(cat).toMatchObject({ act: Act.belly, goal: null })
	cat.jump = { duration: 1, from: { x: 0, y: 0 }, height: 50, next: Act.sit, start: 10 }
	cat.act = Act.jump
	pet(cat, world.now)
	expect(cat.act).toBe(Act.jump)
})
