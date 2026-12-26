// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { expect, test } from "vitest"
import { think } from "@/features/cats/mind/catMind"
import { type Mind } from "@/features/cats/mind/mind"
import { createLoneMind, createWorld, moveCats, shelf } from "@/features/cats/world/testWorld"
import type { World } from "@/features/cats/world/world"
import { Act } from "./cat"
import { carry, drop } from "./catCarry"
import { move } from "./catMoves"
import { choosePose } from "./catPoses"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

const half = () => 0.5

test("a held cat hangs from the hand and does nothing else", () => {
	const world = createWorld({})
	const [cat] = world.cats
	carry(cat, { x: 640, y: 200 }, world)
	think(createLoneMind(), world, half)
	move(cat, 1, world)
	expect(cat).toMatchObject({ act: Act.held, perch: null, x: 640 })
	expect(cat.y).toBeCloseTo(200 + 0.445 * 200)
})

test("a cat that is let go turns over in the air, lands on its feet and stares at the visitor", () => {
	const world = createWorld({})
	const [cat] = world.cats
	carry(cat, { x: 300, y: 150 }, world)
	drop(cat, createLoneMind(), world)
	expect(cat.act).toBe(Act.fall)
	const rows = [0.15, 0.36, 0.44, 0.55].map((time) => choosePose(cat, { ...world, now: world.now + time }).column)
	expect(rows).toEqual([1, 2, 3, 4])
	world.now += 1
	move(cat, 1 / 60, world)
	expect(cat.act).toBe(Act.land)
	world.now += 0.4
	move(cat, 1 / 60, world)
	expect(cat).toMatchObject({ act: Act.glare, jump: null, perch: shelf.key, x: 300, y: 500 })
})

/**
 * @param world - The page
 * @param mind - What the cats remember
 * @param seconds - How long
 */
function wait(world: World, mind: Mind, seconds: number) {
	for (let step = 0; step < seconds * 4; step++) {
		world.now += 0.25
		think(mind, world, half)
		moveCats(world, 0.25)
	}
}

test("a cat falls straight down and stays there, even in front of text", () => {
	const text = { bottom: 700, isPicture: false, left: 0, right: 1200, top: 600 }
	const lower = { ...shelf, key: {}, top: 700 }
	const world = createWorld({ perches: [shelf, lower], walls: [text] })
	const mind = createLoneMind()
	const [cat] = world.cats
	carry(cat, { x: 470, y: 560 }, world)
	drop(cat, mind, world)
	wait(world, mind, 20)
	expect(cat).toMatchObject({ perch: lower.key, x: 470, y: 700 })
})

test("with nothing below, a cat jumps to the closest perch and stays there", () => {
	const lower = { ...shelf, key: {}, left: 700, top: 850, width: 400 }
	const world = createWorld({ perches: [shelf, lower] })
	const mind = createLoneMind()
	const [cat] = world.cats
	carry(cat, { x: 450, y: 520 }, world)
	drop(cat, mind, world)
	expect(cat.act).not.toBe(Act.fall)
	wait(world, mind, 20)
	expect(cat).toMatchObject({ perch: shelf.key, x: 450, y: 500 })
})

test("a cat that is let go beside a perch lands on its closest end", () => {
	const world = createWorld({ perches: [{ ...shelf, left: 500, width: 600 }] })
	const [cat] = world.cats
	carry(cat, { x: 150, y: 300 }, world)
	drop(cat, createLoneMind(), world)
	expect(cat).toMatchObject({ perch: shelf.key, spot: 54 })
})

test("a cat that someone put down doesn't run after the cursor", () => {
	const world = createWorld({})
	const mind = createLoneMind()
	const [cat] = world.cats
	carry(cat, { x: 150, y: 300 }, world)
	drop(cat, mind, world)
	const { spot } = cat
	world.mouse = { movedAt: Infinity, x: 640, y: 450 }
	wait(world, mind, 20)
	expect(cat.spot).toBe(spot)
})

test("a cat that is let go just above the ground has no time to turn over", () => {
	const world = createWorld({})
	const [cat] = world.cats
	carry(cat, { x: 300, y: 380 }, world)
	drop(cat, createLoneMind(), world)
	expect(cat.act).toBe(Act.jump)
})

test("a cat dropped next to another one stares first, and then they fight", () => {
	const world = createWorld({})
	const mind = createLoneMind()
	const [kaneki, , muffin] = world.cats
	carry(muffin, { x: kaneki.x + 100, y: 300 }, world)
	drop(muffin, mind, world)
	const acts = new Set<string>()
	for (let step = 0; step < 32; step++) {
		world.now += 0.25
		think(mind, world, half)
		moveCats(world, 0.25)
		acts.add(muffin.act)
	}
	const order: string[] = [Act.glare, Act.growl, Act.hiss, Act.fight]
	expect([...acts].filter((act) => order.includes(act))).toEqual(order)
})

test("reduced motion puts the cat down without a fall", () => {
	const world = createWorld({ isStill: true })
	const [cat] = world.cats
	carry(cat, { x: 300, y: 150 }, world)
	drop(cat, createLoneMind(), world)
	expect(cat).toMatchObject({ act: Act.glare, jump: null, perch: shelf.key })
})
