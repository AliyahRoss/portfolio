// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { CatName } from "@/shared/cats/catName"
import { isNapping } from "@/shared/cats/catNap"
import { listenFor, sendSignal, Signal } from "@/shared/site/signals"
import { EggName, findEgg } from "./eggs"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const buttonOrder = "123456" // The numbers of the board's buttons, in the order that counts.
const catCount = Object.values(CatName).length
const magicWord = "meow"

const timeAway = 6_000 // How long something that flew away stays away, in milliseconds.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// What the visitor did so far, and whether that finds a surprise.
class EggHunt {
	private readonly onFind: (message: string) => void // Gets the message to show.
	private readonly petted: Set<CatName> // The cats that were petted.
	private pressed: string // The last buttons that were pressed on the board.
	private typed: string // The last letters that were typed.

	constructor(onFind: (message: string) => void) {
		this.onFind = onFind
		this.petted = new Set()
		this.pressed = ""
		this.typed = ""
	}

	/**
	 * Shows the message of a surprise, unless it's turned off.
	 *
	 * @param name - The surprise
	 */
	find(name?: string) {
		const egg = findEgg(name)
		if (egg) this.onFind(egg.message)
	}

	/**
	 * @param cat - The cat that was just petted
	 */
	pet(cat: CatName) {
		this.petted.add(cat)
		if (this.petted.size < catCount) return
		this.petted.clear()
		this.find(EggName.allPets)
	}

	/**
	 * @param button - The number of the button that was just pressed
	 */
	press(button: number) {
		this.pressed = addToEnd(this.pressed, String(button), buttonOrder)
		if (this.pressed === buttonOrder) this.find(EggName.boardOrder)
	}

	/**
	 * Follows what's typed. The magic word calls the cats, unless they're napping.
	 *
	 * @param key - The key that was just pressed
	 */
	type(key: string) {
		this.typed = addToEnd(this.typed, key.toLowerCase(), magicWord)
		if (this.typed !== magicWord || isNapping() || !findEgg(EggName.meow)) return
		sendSignal(Signal.catCall, null)
		this.find(EggName.meow)
	}
}

/**
 * @param onFind - Gets the message to show
 * @returns The hunt
 */
function newEggHunt(onFind: (message: string) => void) {
	return new EggHunt(onFind)
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param onFind - Gets the message to show
 * @param signal - Stops waiting
 */
export function watchEggs(onFind: (message: string) => void, signal: AbortSignal) {
	const hunt = newEggHunt(onFind)

	document.addEventListener("click", ({ target }) => {
		const spot = target instanceof Element && target.closest<HTMLElement>("[data-egg]")
		if (!spot) return
		hunt.find(spot.dataset.egg)
		leave(spot)
	}, { signal })

	document.addEventListener("keydown", ({ key, target }) => {
		if (target instanceof Element && target.matches("input, textarea")) return
		hunt.type(key)
	}, { signal })

	listenFor(Signal.boardPress, (button) => hunt.press(button), signal)
	listenFor(Signal.catPet, (cat) => hunt.pet(cat), signal)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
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
	setTimeout(() => delete spot.dataset.found, timeAway)
}
