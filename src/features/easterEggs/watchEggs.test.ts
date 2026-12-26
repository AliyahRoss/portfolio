// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { listenFor, sendSignal } from "@/shared/signals"
import { eggs, type EggName } from "./eggs"
import { watchEggs } from "./watchEggs"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const cats = { mood: "awake" }
const onFind = vi.fn<(message: string) => void>()
let leaving = new AbortController()

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
beforeEach(() => {
	cats.mood = "awake"
	leaving = new AbortController()
	const documentElement = { dataset: { get cats() { return cats.mood } } }
	vi.stubGlobal("document", Object.assign(new EventTarget(), { documentElement }))
	vi.stubGlobal("Element", class {})
	watchEggs(onFind, leaving.signal)
})

afterEach(() => {
	leaving.abort()
	onFind.mockReset()
	vi.unstubAllGlobals()
})

test("every surprise is in the list once", () => {
	expect(new Set(eggs.map(({ name }) => name)).size).toBe(eggs.length)
})

test("typing meow calls the cats, even in the middle of other letters", () => {
	const onCall = vi.fn()
	listenFor("catCall", onCall, leaving.signal)
	type("home")
	expect(onFind).not.toHaveBeenCalled()
	type("mMeOw")
	expect(onCall).toHaveBeenCalledOnce()
	expect(onFind).toHaveBeenCalledExactlyOnceWith(read("meow"))
})

test("napping cats don't answer", () => {
	cats.mood = "napping"
	type("meow")
	expect(onFind).not.toHaveBeenCalled()
})

test("the board's buttons only count in the right order", () => {
	for (const button of [1, 2, 3, 5, 4, 6]) sendSignal("boardPress", button)
	expect(onFind).not.toHaveBeenCalled()
	for (const button of [1, 2, 3, 4, 5, 6]) sendSignal("boardPress", button)
	expect(onFind).toHaveBeenCalledExactlyOnceWith(read("boardOrder"))
})

test("all three cats have to be petted", () => {
	for (const cat of ["Kaneki", "Kaneki", "Lady"]) sendSignal("catPet", cat)
	expect(onFind).not.toHaveBeenCalled()
	sendSignal("catPet", "Muffin")
	expect(onFind).toHaveBeenCalledExactlyOnceWith(read("allPets"))
})

test("nothing happens after leaving", () => {
	leaving.abort()
	type("meow")
	expect(onFind).not.toHaveBeenCalled()
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the message of a surprise.
 *
 * @param name - The surprise
 * @returns Its message
 */
function read(name: EggName) {
	const egg = eggs.find((candidate) => candidate.name === name)
	if (!egg) throw new Error(`${name} isn't in the list.`)
	return egg.message
}

/**
 * Types on the keyboard.
 *
 * @param text - What to type
 */
function type(text: string) {
	for (const key of text) document.dispatchEvent(Object.assign(new Event("keydown"), { key }))
}
