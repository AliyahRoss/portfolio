// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { AttackKind, type Attack, type AttackSpot } from "./attack"
import { newBlock } from "./block"
import { newPounce } from "./pounce"
import { newPush } from "./push"
import { newSlam } from "./slam"
import { newSwipe } from "./swipe"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param kind - What the kitty does
 * @param spot - Where
 * @returns The attack
 */
export function createAttack(kind: AttackKind, spot: AttackSpot): Attack {
	switch (kind) {
		case AttackKind.block: return newBlock(spot)
		case AttackKind.pounce: return newPounce(spot)
		case AttackKind.push: return newPush(spot)
		case AttackKind.slam: return newSlam(spot)
		case AttackKind.swipe: return newSwipe(spot)
	}
}
