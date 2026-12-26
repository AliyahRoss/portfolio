// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Count } from "@/features/signalRun/rules/goals"
import type { Runner } from "@/features/signalRun/rules/runner"
import { AttackKind, type AttackSpot } from "./attack"
import { Paw } from "./paw"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const pawBottom = 13 // How much room there is under the paw.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The paw is up in the air. The way past is under it.
export class Swipe extends Paw {
	readonly kind = AttackKind.swipe

	protected override readonly count = Count.duckedLady

	/**
	 * @param runner - The spark
	 * @returns Whether it's too tall
	 */
	protected isInWay(runner: Runner) {
		return runner.getTop() > pawBottom
	}
}

/**
 * @param spot - Where
 * @returns The attack
 */
export function newSwipe(spot: AttackSpot) {
	return new Swipe(spot)
}
