// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { expect, test } from "vitest"
import { carry, drop } from "./catCarry"
import { createMind, think } from "./catMind"
import { move } from "./catMoves"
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

test("a cat that is let go falls straight down and stares at the visitor", () => {
	const world = createWorld({})
	const [cat] = world.cats
	carry(cat, { x: 300, y: 150 }, world)
	drop(cat, createMind(), world)
	expect(cat.act).toBe("jump")
	world.now += 1
	move(cat, 1 / 60, world)
	expect(cat).toMatchObject({ act: "glare", jump: null, perch: shelf.key, x: 300, y: 500 })
})

test("a cat dropped next to another one stares first, and then they fight", () => {
	const world = createWorld({})
	const mind = createMind()
	const [kaneki, , muffin] = world.cats
	carry(muffin, { x: kaneki.x + 100, y: 300 }, world)
	drop(muffin, mind, world)
	const acts = new Set<string>()
	for (let step = 0; step < 24; step++) {
		world.now += 0.25
		think(mind, world, half)
		for (const cat of world.cats) move(cat, 0.25, world)
		acts.add(muffin.act)
	}
	expect([...acts].slice(0, 5)).toEqual(["jump", "glare", "sulk", "hiss", "fight"].filter((act) => acts.has(act)))
	expect(acts).toContain("glare")
	expect(acts).toContain("fight")
})

test("reduced motion puts the cat down without a fall", () => {
	const world = createWorld({ isStill: true })
	const [cat] = world.cats
	carry(cat, { x: 300, y: 150 }, world)
	drop(cat, createMind(), world)
	expect(cat).toMatchObject({ act: "glare", jump: null, perch: shelf.key })
})
