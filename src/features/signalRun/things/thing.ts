// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Run } from "@/features/signalRun/rules/run"
import type { ThingKind } from "./thingKind"

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Something on the road. Each kind decides by itself what happens when the spark gets there.
export abstract class Thing {
	isGone = false
	y = 0

	constructor(
		readonly kind: ThingKind,
		public at: number, // How far along the road it is.
		public x: number // How far across the road it is.
	) {}

	/**
	 * @param run - The run
	 */
	abstract step(run: Run): void
}
