// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group } from "three"
import { extraColors } from "@/features/catStudio/cat/catLooks"
import { createBlock } from "@/features/catStudio/cat/catShapes"
import { moveMoth } from "@/features/catStudio/motions/hunting"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const flapping = { pace: 26, reach: 0.8 } // How fast and how far the wings go.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The moth that a cat hunts.
export class Moth {
	readonly group = new Group()
	private readonly wings = [-1, 1].map((side) => ({ side, wing: createWing(side) }))

	constructor() {
		const body = createBlock([1, 1, 3.4], [0, 0, 0], extraColors.mothBody)
		this.group.add(body, ...this.wings.map(({ wing }) => wing))
	}

	/**
	 * @param time - The time since the hunt started, in seconds
	 * @param now - The time, in seconds, for the wings
	 */
	fly(time: number, now: number) {
		const { turn, x, y, z } = moveMoth(time)
		this.group.position.set(x, y, z)
		this.group.rotation.y = turn
		for (let i = 0, len = this.wings.length; i < len; i++) {
			const { side, wing } = this.wings[i]
			wing.rotation.z = side * Math.sin(now * flapping.pace) * flapping.reach
		}
	}
}

/**
 * @returns The moth
 */
export function newMoth() {
	return new Moth()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param side - -1 or 1
 * @returns The wing on that side
 */
function createWing(side: number) {
	const wing = new Group()
	wing.add(
		createBlock([3.2, 0.4, 2.4], [side * 2, 0, 0.5], extraColors.mothLight),
		createBlock([2.2, 0.4, 1.6], [side * 1.5, 0, -1.3], extraColors.mothWing),
		createBlock([1, 0.5, 1], [side * 2.4, 0.02, 0.6], extraColors.mothDark)
	)
	return wing
}
