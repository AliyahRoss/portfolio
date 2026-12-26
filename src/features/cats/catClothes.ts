// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { startAct } from "./catMoves"
import type { Act, Cat, Perch } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const changingActs: readonly Act[] = ["disrobe", "dress", "robe", "toss", "undress"]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** How far a graduate is with getting dressed when only the cap is missing, from 0 to 1. */
export const caplessShare = 9 / 16

/** How long it takes to get dressed. */
export const dressSeconds = 1.25

/** How long it takes to go straight from the gown to the glasses, or back. */
export const swapSeconds = 1.2

/** How long a graduate watches its cap fly before it takes off the gown. */
export const tossSeconds = 1

/** How long it takes to take everything off. */
export const undressSeconds = { graduate: 1.65, scholar: 0.85 }

/**
 * Lets a cat change into what cats wear where it is now, once it has landed. It takes off its old clothes before it
 * puts on new ones. Between the gown and the glasses it stays on its feet and does both in one go.
 *
 * @param cat - The cat
 * @param perch - The perch it's on
 * @param now - The time
 */
export function changeClothes(cat: Cat, { outfit }: Perch, now: number) {
	const isDone = now >= cat.actEnd
	if (cat.act === "robe" && isDone) {
		cat.outfit = "graduate"
		// The gown is already on
		startAct(cat, "dress", now, dressSeconds * (1 - caplessShare))
		cat.actStart -= dressSeconds * caplessShare
		return
	}
	if (cat.act === "toss" && isDone) {
		cat.outfit = "scholar"
		startAct(cat, "disrobe", now, swapSeconds)
		return
	}
	if (cat.act === "undress" && isDone) cat.outfit = null
	if (cat.outfit === outfit) return
	if (cat.outfit === "graduate" && outfit === "scholar") {
		startAct(cat, "toss", now, tossSeconds)
		return
	}
	if (cat.outfit === "scholar" && outfit === "graduate") {
		startAct(cat, "robe", now, swapSeconds)
		return
	}
	if (cat.outfit === "graduate" || cat.outfit === "scholar") {
		startAct(cat, "undress", now, undressSeconds[cat.outfit])
		return
	}
	cat.outfit = outfit
	// Being hungry is nothing to put on
	if (outfit === "graduate" || outfit === "scholar") startAct(cat, "dress", now, dressSeconds)
}

/**
 * Checks whether a cat is changing its clothes.
 *
 * @param cat - The cat
 * @returns Whether it's in the middle of it, or just finished a step
 */
export function isChanging({ act }: Cat) {
	return changingActs.includes(act)
}
