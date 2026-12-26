// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { CatName } from "@/shared/cats/catName"
import { Attack, AttackKind, type AttackSpot } from "./attack"

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Muffin pushes something off her boxes. What she pushes is an obstacle of its own, so she never touches the spark.
export class Push extends Attack {
	readonly kind = AttackKind.push
	readonly kitty = CatName.muffin

	/**
	 * @returns The middle of the road
	 */
	protected findX() {
		return 0
	}

	/**
	 * @returns False
	 */
	protected touches() {
		return false
	}
}

/**
 * @param spot - Where
 * @returns The attack
 */
export function newPush(spot: AttackSpot) {
	return new Push(spot)
}
