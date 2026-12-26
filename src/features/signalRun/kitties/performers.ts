// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Backstage } from "@/features/signalRun/scene/backstage"
import { CatName } from "@/shared/cats/catName"
import { newKaneki } from "./kaneki"
import { newLady } from "./lady"
import { newMuffin } from "./muffin"
import type { Performer } from "./performer"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param name - The kitty
 * @param backstage - What's needed to put it into the scene
 * @returns The kitty and its boxes
 */
export function createPerformer(name: CatName, backstage: Backstage): Performer {
	switch (name) {
		case CatName.kaneki: return newKaneki(backstage)
		case CatName.lady: return newLady(backstage)
		case CatName.muffin: return newMuffin(backstage)
	}
}
