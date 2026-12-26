// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { isNapping } from "@/shared/catNap"
import { listenFor, sendSignal } from "@/shared/signals"
import { findEgg } from "./eggs"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const buttonOrder = "123456"
const catCount = 3
const magicWord = "meow"

/** How long something that flew away stays away. */
const secondsAway = 6

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Waits for the visitor to find a hidden surprise.
 *
 * @param onFind - Gets the message to show
 * @param signal - Stops waiting
 */
export function watchEggs(onFind: (message: string) => void, signal: AbortSignal) {
	const petted = new Set<string>()
	let pressed = ""
	let typed = ""

	const _find = (name?: string) => {
		const egg = findEgg(name)
		if (egg) onFind(egg.message)
	}

	document.addEventListener("click", ({ target }) => {
		const spot = target instanceof Element && target.closest<HTMLElement>("[data-egg]")
		if (!spot) return
		_find(spot.dataset.egg)
		leave(spot)
	}, { signal })

	document.addEventListener("keydown", ({ key, target }) => {
		if (target instanceof Element && target.matches("input, textarea")) return
		typed = addToEnd(typed, key.toLowerCase(), magicWord)
		if (typed !== magicWord || isNapping() || !findEgg("meow")) return
		sendSignal("catCall", null)
		_find("meow")
	}, { signal })

	listenFor("boardPress", (button) => {
		pressed = addToEnd(pressed, String(button), buttonOrder)
		if (pressed === buttonOrder) _find("boardOrder")
	}, signal)

	listenFor("catPet", (cat) => {
		petted.add(cat)
		if (petted.size < catCount) return
		petted.clear()
		_find("allPets")
	}, signal)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Remembers the last few things that were typed or pressed, as many as the goal has.
 *
 * @param soFar - What came before
 * @param next - The newest one
 * @param goal - What the visitor may be about to finish
 * @returns The end of it all
 */
function addToEnd(soFar: string, next: string, goal: string) {
	return (soFar + next).slice(-goal.length)
}

/**
 * Marks something as found for a few seconds. The moth uses that time to fly away.
 *
 * @param spot - What was found
 */
function leave(spot: HTMLElement) {
	spot.dataset.found = ""
	setTimeout(() => delete spot.dataset.found, secondsAway * 1000)
}
