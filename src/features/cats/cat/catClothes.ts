// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Perch } from "@/features/cats/world/world"
import { Outfit } from "@/shared/cats/outfit"
import { Act, type Cat } from "./cat"
import { startAct } from "./catMoves"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// How far a graduate is with getting dressed when only the cap is missing, from 0 to 1.
export const caplessShare = 9 / 16
const changingActs: readonly Act[] = [Act.disrobe, Act.dress, Act.robe, Act.toss, Act.undress]

export const dressSeconds = 1.25 // How long it takes to get dressed, in seconds.
export const swapSeconds = 1.2 // How long it takes to go straight from the gown to the glasses, or back.
export const tossSeconds = 1 // How long a graduate watches its cap fly before it takes off the gown.
// How long it takes to take everything off.
export const undressSeconds = { [Outfit.graduate]: 1.65, [Outfit.scholar]: 0.85 }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Lets a cat change into what cats wear where it is now, once it has landed. It takes off its old clothes before it
 * puts on new ones. Between the gown and the glasses it stays on its feet and does both in one go.
 *
 * @param cat - The cat
 * @param perch - The perch it's on
 * @param now - The time
 */
export function changeClothes(cat: Cat, { outfit }: Perch, now: number) {
	if (now >= cat.actEnd && finishStep(cat, now)) return
	if (cat.outfit === outfit) return
	switch (cat.outfit) {
		case Outfit.graduate:
			if (outfit === Outfit.scholar) startAct(cat, Act.toss, now, tossSeconds)
			else startAct(cat, Act.undress, now, undressSeconds[Outfit.graduate])
			return
		case Outfit.scholar:
			if (outfit === Outfit.graduate) startAct(cat, Act.robe, now, swapSeconds)
			else startAct(cat, Act.undress, now, undressSeconds[Outfit.scholar])
			return
	}
	cat.outfit = outfit
	// Being hungry is nothing to put on
	if (outfit === Outfit.graduate || outfit === Outfit.scholar) startAct(cat, Act.dress, now, dressSeconds)
}

/**
 * @param cat - The cat
 * @returns Whether it's in the middle of it, or just finished a step
 */
export function isChanging({ act }: Cat) {
	return changingActs.includes(act)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * Finishes a step of changing clothes, and starts the next one if it belongs to the same change.
 *
 * @param cat - The cat
 * @param now - The time
 * @returns Whether another step started
 */
function finishStep(cat: Cat, now: number) {
	switch (cat.act) {
		case Act.robe:
			cat.outfit = Outfit.graduate
			// The gown is already on
			startAct(cat, Act.dress, now, dressSeconds * (1 - caplessShare))
			cat.actStart -= dressSeconds * caplessShare
			return true
		case Act.toss:
			cat.outfit = Outfit.scholar
			startAct(cat, Act.disrobe, now, swapSeconds)
			return true
		case Act.undress:
			cat.outfit = Outfit.none
			return false
		default:
			return false
	}
}
