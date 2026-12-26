// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Scene } from "three"
import type { Surfaces } from "@/features/signalRun/models/surfaces"
import type { Dice } from "@/shared/helpers/dice"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// What everyone who puts something into the scene needs.
export type Backstage = {
	dice: Dice
	surfaces: Surfaces
	world: Scene
}

export type Moment = {
	now: number // The time, in seconds.
	passed: number // The time since the last picture.
	sinceEnd: number // How long ago the run ended.
}
