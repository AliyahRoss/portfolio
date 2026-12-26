// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { expect, test } from "vitest"
import { carry, drop } from "./catCarry"
import { createMind, think } from "./catMind"
import { move } from "./catMoves"
import { choosePose } from "./catPoses"
import { createWorld, shelf } from "./testWorld"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
const half = () => 0.5

test("a held cat hangs from the hand and does nothing else", () => {
	const world = createWorld({})
	const [cat] = world.cats
	carry(cat, { x: 640, y: 200 }, world)
	think(createMind(), world, half)
	move(cat, 1, world)
	expect(cat).toMatchObject({ act: "held", perch: null, x: 640 })
	expect(cat.y).toBeCloseTo(200 + 0.445 * 200)
})

test("a cat that is let go turns over in the air, lands on its feet and stares at the visitor", () => {
	const world = createWorld({})
	const [cat] = world.cats
	carry(cat, { x: 300, y: 150 }, world)
	drop(cat, createMind(), world)
	expect(cat.act).toBe("fall")
	const rows = [0.15, 0.36, 0.44, 0.55].map((time) => choosePose(cat, { ...world, now: world.now + time }).column)
	expect(rows).toEqual([1, 2, 3, 4])
	world.now += 1
	move(cat, 1 / 60, world)
	expect(cat.act).toBe("land")
	world.now += 0.4
	move(cat, 1 / 60, world)
	expect(cat).toMatchObject({ act: "glare", jump: null, perch: shelf.key, x: 300, y: 500 })
})

test("a cat that is let go just above the ground has no time to turn over", () => {
	const world = createWorld({})
	const [cat] = world.cats
	carry(cat, { x: 300, y: 380 }, world)
	drop(cat, createMind(), world)
	expect(cat.act).toBe("jump")
})

test("a cat dropped next to another one stares first, and then they fight", () => {
	const world = createWorld({})
	const mind = createMind()
	const [kaneki, , muffin] = world.cats
	carry(muffin, { x: kaneki.x + 100, y: 300 }, world)
	drop(muffin, mind, world)
	const acts = new Set<string>()
	for (let step = 0; step < 32; step++) {
		world.now += 0.25
		think(mind, world, half)
		for (const cat of world.cats) move(cat, 0.25, world)
		acts.add(muffin.act)
	}
	const order = ["glare", "growl", "hiss", "fight"]
	expect([...acts].filter((act) => order.includes(act))).toEqual(order)
})

test("reduced motion puts the cat down without a fall", () => {
	const world = createWorld({ isStill: true })
	const [cat] = world.cats
	carry(cat, { x: 300, y: 150 }, world)
	drop(cat, createMind(), world)
	expect(cat).toMatchObject({ act: "glare", jump: null, perch: shelf.key })
})
