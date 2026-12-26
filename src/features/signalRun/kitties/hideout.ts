// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Group } from "three"
import type { Attack } from "@/features/signalRun/attacks/attack"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const hideoutX = 66 // How far the boxes are from the middle of the road.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// A box beside the road, for one kitty.
export class Hideout {
	readonly at: number // How far along the road it is.
	readonly bottom: number // How high the box stands.
	readonly side: number // The side of the road: -1 is the left, and 1 the right.

	attack: Attack | null // Null if the kitty only wants to look.

	constructor(
		readonly box: Group,
		{ at, attack, bottom, side }: HideoutSpot
	) {
		this.at = at
		this.attack = attack
		this.bottom = bottom
		this.side = side
	}

	/**
	 * @returns How far the box is from the middle of the road, to the right
	 */
	getX() {
		return this.side * hideoutX
	}
}

/**
 * @param box - The model
 * @param spot - Where it goes, and what happens there
 * @returns The hideout
 */
export function newHideout(box: Group, spot: HideoutSpot) {
	return new Hideout(box, spot)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type HideoutSpot = {
	at: number
	attack: Attack | null
	bottom: number
	side: number
}
