// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Group } from "three"
import { createTrap } from "@/features/signalRun/kitties/hideoutBoxes"
import type { Surfaces } from "@/features/signalRun/models/surfaces"
import { laneWidth } from "@/features/signalRun/road/places"
import { Phase, type Run } from "@/features/signalRun/rules/run"
import { ease } from "@/shared/helpers/numbers"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const drop = { from: 0.25, height: 60, to: 0.7 } // The times are in seconds after the end.
const ground = 1.8

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The small box that drops around the spark when a run is over.
export class Trap {
	constructor(
		readonly group: Group
	) {}

	/**
	 * @param run - The run
	 * @param sinceEnd - How long ago the run ended, in seconds
	 */
	draw({ phase, runner }: Run, sinceEnd: number) {
		const { group } = this
		const height = 1 - ease(drop.from, drop.to, sinceEnd)
		group.position.set(runner.lane * laneWidth, ground + height * drop.height, 0)
		group.visible = phase === Phase.over
	}
}

/**
 * @param surfaces - The surfaces
 * @returns The box
 */
export function newTrap(surfaces: Surfaces) {
	return new Trap(createTrap(surfaces))
}
