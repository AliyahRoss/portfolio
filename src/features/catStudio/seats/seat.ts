// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group } from "three"
import { MotionName } from "@/features/catStudio/motions/catMotions"
import type { Fire } from "./fire"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const floor = -24 // Where the floor is. The cats always sit at 0.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// What a cat sits on. Its top is at 0, and there's room for every motion.
export class Seat {
	readonly fire: Fire | null = null // Only a throne has it.
	readonly front: number = 0 // How far in front of the cat its hearts and letters rise.
	readonly group = new Group()

	/**
	 * Picks how far to turn for a motion. A cat that jumps up would hit the back of its seat, so the seat turns around.
	 *
	 * @param motion - What the cat does
	 * @param yaw - How far the cat turns to show it from its best side
	 * @returns How far the cat turns with its seat, and how far the seat turns under the cat
	 */
	pickTurns(motion: MotionName, yaw: number) {
		const seat = motion === MotionName.jumpUp ? Math.PI : 0
		return { seat, yaw }
	}
}
