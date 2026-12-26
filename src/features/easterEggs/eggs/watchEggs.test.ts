// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { CatName } from "@/shared/cats/catName"
import { listenFor, sendSignal, Signal } from "@/shared/site/signals"
import { EggName, eggs } from "./eggs"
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
	listenFor(Signal.catCall, onCall, leaving.signal)
	type("home")
	expect(onFind).not.toHaveBeenCalled()
	type("mMeOw")
	expect(onCall).toHaveBeenCalledOnce()
	expect(onFind).toHaveBeenCalledExactlyOnceWith(read(EggName.meow))
})

test("napping cats don't answer", () => {
	cats.mood = "napping"
	type("meow")
	expect(onFind).not.toHaveBeenCalled()
})

test("the board's buttons only count in the right order", () => {
	const buttons = [1, 2, 3, 5, 4, 6]
	for (let i = 0, len = buttons.length; i < len; i++) sendSignal(Signal.boardPress, buttons[i])
	expect(onFind).not.toHaveBeenCalled()
	const inOrder = [1, 2, 3, 4, 5, 6]
	for (let i = 0, len = inOrder.length; i < len; i++) sendSignal(Signal.boardPress, inOrder[i])
	expect(onFind).toHaveBeenCalledExactlyOnceWith(read(EggName.boardOrder))
})

test("all three cats have to be petted", () => {
	const petted = [CatName.kaneki, CatName.kaneki, CatName.lady]
	for (let i = 0, len = petted.length; i < len; i++) sendSignal(Signal.catPet, petted[i])
	expect(onFind).not.toHaveBeenCalled()
	sendSignal(Signal.catPet, CatName.muffin)
	expect(onFind).toHaveBeenCalledExactlyOnceWith(read(EggName.allPets))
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
 * @param name - The surprise
 * @returns Its message
 */
function read(name: EggName) {
	const egg = eggs.find((candidate) => candidate.name === name)
	if (!egg) throw new Error(`${name} isn't in the list.`)
	return egg.message
}

/**
 * @param text - What to type
 */
function type(text: string) {
	for (let i = 0, len = text.length; i < len; i++) {
		const key = text[i]
		document.dispatchEvent(Object.assign(new Event("keydown"), { key }))
	}
}
