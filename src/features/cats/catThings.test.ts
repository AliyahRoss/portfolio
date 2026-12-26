// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { expect, test } from "vitest"
import { createThings, placeThings } from "./catThings"
import { createWorld, shelf } from "./testWorld"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates a source of numbers that is the same in every test run.
 *
 * @returns Gives a number from 0 up to 1, like Math.random
 */
function createRandom() {
	let seed = 7
	return () => {
		seed = seed * 16807 % 2147483647
		return seed / 2147483647
	}
}

test("the litter box goes to the bottom of the page and the bowls go anywhere else", () => {
	const bottom = { ...shelf, key: {}, top: 2000 }
	const things = createThings()
	placeThings(things, createWorld({ perches: [bottom, shelf], things }), createRandom())
	expect(things.map((thing) => thing.perch)).toEqual([bottom.key, shelf.key, shelf.key])
})

test("things stay where they are, even when a cat walks past", () => {
	const bottom = { ...shelf, key: {}, top: 2000 }
	const things = createThings()
	const world = createWorld({ perches: [bottom, shelf], things })
	const random = createRandom()
	placeThings(things, world, random)
	const before = things.map((thing) => thing.share)
	world.cats[0].spot = Number(before[1]) * shelf.width
	placeThings(things, world, random)
	expect(things.map((thing) => thing.share)).toEqual(before)
})

test("things are not shown when there's no room", () => {
	const things = createThings()
	const wall = { bottom: 490, isPicture: false, left: 0, right: 2000, top: 300 }
	placeThings(things, createWorld({ things, walls: [wall] }), createRandom())
	expect(things.map((thing) => thing.perch)).toEqual([null, null, null])
})

test("bowls stay off a narrow perch at the top, where all three cats need the room", () => {
	const bottom = { ...shelf, key: {}, top: 2000 }
	const top = { ...shelf, width: 700 }
	const things = createThings()
	placeThings(things, createWorld({ perches: [bottom, top], things }), createRandom())
	expect(things.map((thing) => thing.perch)).toEqual([bottom.key, null, null])
})
