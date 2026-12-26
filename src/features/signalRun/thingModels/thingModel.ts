// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Group } from "three"
import type { Run } from "@/features/signalRun/rules/run"
import type { Thing } from "@/features/signalRun/things/thing"

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// What something on the road looks like. Some kinds move in their own way, and have a class for it.
export class ThingModel {
	constructor(
		readonly group: Group
	) {}

	/**
	 * @param _now - The time, in seconds. Most things don't move by themselves.
	 * @param thing - What it shows
	 * @param run - The run
	 */
	draw(_now: number, { at, x, y }: Thing, { far }: Run) {
		this.group.position.set(x, y, far - at)
	}

	hide() {
		this.group.visible = false
	}

	// Gets it ready for the next thing, after it was hidden.
	reuse() {
		const { group } = this
		group.rotation.set(0, 0, 0)
		group.scale.set(1, 1, 1)
		group.visible = true
	}
}

/**
 * @param group - The model
 * @returns Something that stands still
 */
export function newThingModel(group: Group) {
	return new ThingModel(group)
}
