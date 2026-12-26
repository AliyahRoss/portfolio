// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Attack } from "@/features/signalRun/attacks/attack"
import type { Thing } from "@/features/signalRun/things/thing"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// Everything that can happen in a run. The scene decides what it looks like, and the game what it sounds like.
export enum News {
	attackHeard = "attackHeard",
	attackLanded = "attackLanded",
	attackMissed = "attackMissed",
	attackZoomed = "attackZoomed", // The spark dashed through a kitty.

	bitTaken = "bitTaken",
	prizeTaken = "prizeTaken",
	streakGrew = "streakGrew",

	closeCall = "closeCall",
	gateSeen = "gateSeen",
	placeReached = "placeReached",
	rollerSeen = "rollerSeen",
	thingSmashed = "thingSmashed",

	dashed = "dashed",
	dashMissing = "dashMissing", // Not enough bits yet.
	dashReady = "dashReady",
	ducked = "ducked",
	jumped = "jumped",
	landed = "landed",
	moved = "moved",
	yarnMissing = "yarnMissing",
	yarnRolled = "yarnRolled",

	hurt = "hurt",
	saved = "saved", // The shield took the hit.
	stopped = "stopped" // The last heart is gone.
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type Message = {
	attack?: Attack // The kitty it's about.
	news: News
	points?: number
	thing?: Thing // The thing it's about.
}
