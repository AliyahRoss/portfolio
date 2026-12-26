// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { expect, test } from "vitest"
import { Act } from "@/features/cats/cat/cat"
import { createLoneMind, createWorld } from "@/features/cats/world/testWorld"
import { quarrel, visit } from "./catQuarrels"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

test("two cats that sit too close growl, then hiss, then fight, and one of them leaves", () => {
	const world = createWorld({})
	const mind = createLoneMind()
	const [kaneki, lady, muffin] = world.cats
	muffin.spot = kaneki.spot + 100
	quarrel(mind, world)
	expect([kaneki.act, lady.act, muffin.act]).toEqual([Act.growl, Act.sit, Act.growl])
	expect([kaneki.direction, muffin.direction]).toEqual([1, -1])
	world.now += 1.6
	quarrel(mind, world)
	expect([kaneki.act, muffin.act]).toEqual([Act.hiss, Act.hiss])
	world.now += 1.4
	quarrel(mind, world)
	expect([kaneki.act, muffin.act]).toEqual([Act.fight, Act.fight])
	world.now += 3
	quarrel(mind, world)
	expect(world.fight).toBeNull()
	expect(kaneki.act).toBe(Act.glare)
	expect(muffin.act).toBe(Act.jump)
	expect(Math.abs(muffin.spot - kaneki.spot)).toBeGreaterThan(144)
})

test("Lady hisses at a cat that walks by, but nobody else minds", () => {
	const world = createWorld({})
	const [kaneki, lady, muffin] = world.cats
	Object.assign(kaneki, { act: Act.walk, goal: 900, spot: lady.spot - 100 })
	quarrel(createLoneMind(), world)
	expect([kaneki.act, lady.act]).toEqual([Act.walk, Act.hiss])
	world.now += 1.3
	quarrel(createLoneMind(), world)
	expect(world.fight).toBeNull()
	kaneki.spot = muffin.spot - 100
	quarrel(createLoneMind(), world)
	expect(muffin.act).toBe(Act.sit)
})

test("a cat that is taken away in time doesn't fight", () => {
	const world = createWorld({})
	const mind = createLoneMind()
	const [kaneki, , muffin] = world.cats
	muffin.spot = kaneki.spot + 100
	quarrel(mind, world)
	muffin.spot = kaneki.spot + 600
	world.now += 3
	quarrel(mind, world)
	expect(mind.standoff).toBeNull()
	expect(world.fight).toBeNull()
})

test("Lady stays after a fight", () => {
	const world = createWorld({})
	const [, lady, muffin] = world.cats
	world.fight = { cats: [lady, muffin], end: 10, start: 7 }
	quarrel(createLoneMind(), world)
	expect([lady.act, muffin.act]).toEqual([Act.glare, Act.jump])
})

test("cats leave each other alone for a while after a fight", () => {
	const world = createWorld({})
	world.cats[2].spot = world.cats[0].spot + 100
	quarrel({ ...createLoneMind(), peaceUntil: 20 }, world)
	expect(world.cats.map((cat) => cat.act)).toEqual([Act.sit, Act.sit, Act.sit])
})

test("a visit ends right next to another cat", () => {
	const world = createWorld({})
	const [kaneki, lady] = world.cats
	expect(visit(kaneki, world)).toBe(true)
	expect(kaneki.goal).toBe(lady.spot - 120)
})
