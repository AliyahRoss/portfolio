// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { expect, test } from "vitest"
import { createWorld, shelf } from "@/features/cats/world/testWorld"
import type { World } from "@/features/cats/world/world"
import { Outfit } from "@/shared/cats/outfit"
import { createToys, letGo, moveToy, placeToys, tossToy } from "./catToys"
import { ToyState, type Toy } from "./toy"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const frame = 1 / 60
const half = () => 0.5

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

test("a toy that is let go falls, bounces and stops on the perch", () => {
	const { toy, world } = holdYarn(600, 200)
	letGo(toy, world.now)
	run(toy, world, 6)
	expect(toy).toMatchObject({ perch: shelf.key, state: ToyState.resting, vx: 0, y: shelf.top })
	expect(toy.x).toBeCloseTo(600)
})

test("a toy keeps the speed of the hand that throws it", () => {
	const { toy, world } = holdYarn(300, 300)
	for (let step = 0; step < 20; step++) {
		if (toy.hand) toy.hand = { x: toy.hand.x + 5, y: 300 }
		moveToy(toy, frame, world)
	}
	letGo(toy, world.now)
	expect(toy.vx).toBeGreaterThan(250)
	run(toy, world, 0.5)
	expect(toy.x).toBeGreaterThan(500)
})

test("a toy at the end of a perch turns around, or falls if something can catch it", () => {
	const lower = { key: {}, left: 0, outfit: Outfit.none, owner: null, top: 700, width: 1200 }
	const { toy, world } = holdYarn(600, 400)
	const _rollOff = (page: World) => {
		Object.assign(toy, { hand: null, perch: shelf.key, spot: 990, state: ToyState.resting, vx: 400 })
		run(toy, page, 6)
	}
	_rollOff(world)
	expect(toy).toMatchObject({ perch: shelf.key, state: ToyState.resting })
	_rollOff({ ...world, perches: [shelf, lower] })
	expect(toy).toMatchObject({ perch: lower.key, state: ToyState.resting })
})

test("a toy never stops in front of text", () => {
	const wall = { bottom: 495, isPicture: false, left: 700, right: 800, top: 470 }
	const { toy, world } = holdYarn(600, 400)
	Object.assign(toy, { hand: null, perch: shelf.key, spot: 500, state: ToyState.resting, vx: 500 })
	run(toy, { ...world, walls: [wall] }, 6)
	expect(toy.x).toBeLessThan(700)
	expect(toy.vx).toBe(0)
})

test("a toy that fell off the page drops back in", () => {
	const { toy, world } = holdYarn(50, 400)
	letGo(toy, world.now)
	run(toy, world, 3)
	expect(toy.state).toBe(ToyState.lost)
	placeToys([toy], world, half)
	expect(toy).toMatchObject({ state: ToyState.flying, x: 600 })
})

test("reduced motion moves a toy without showing it fly", () => {
	const { toy, world } = holdYarn(600, 200)
	const still = { ...world, isStill: true }
	letGo(toy, world.now)
	moveToy(toy, frame, still)
	expect(toy).toMatchObject({ state: ToyState.resting, vx: 0, y: shelf.top })
	tossToy(toy, still, half)
	expect(toy.state).toBe(ToyState.away)
	placeToys([toy], still, half)
	expect(toy.state).toBe(ToyState.resting)
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param x - Where the hand is, from the left of the page
 * @param y - Where the hand is, from the top of the page
 * @returns The toy and its page
 */
function holdYarn(x: number, y: number) {
	const [toy] = createToys()
	if (!toy) throw new Error("There are no toys.")
	const world = createWorld({ toys: [toy] })
	Object.assign(toy, { hand: { x, y }, state: ToyState.held, x, y })
	return { toy, world }
}

/**
 * @param toy - The toy
 * @param world - The page
 * @param seconds - How long
 */
function run(toy: Toy, world: World, seconds: number) {
	for (let time = 0; time < seconds; time += frame) moveToy(toy, frame, world)
}
