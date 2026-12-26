// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group } from "three"
import { extraColors } from "@/features/catStudio/cat/catLooks"
import { createBlock } from "@/features/catStudio/cat/catShapes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const front = 19

const lineCount = 5

const lineGap = 7.8

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The lines that move under a cat while it walks in place.
export class Treadmill {
	readonly group = new Group()

	constructor() {
		for (let line = 0; line < lineCount; line++)
			this.group.add(createBlock([25, 0.3, 1.2], [0, 0.06, 0], extraColors.treadmill))
	}

	/**
	 * @param distance - How far the cat has walked
	 */
	roll(distance: number) {
		const children = this.group.children
		for (let i = 0, len = children.length; i < len; i++) {
			const line = children[i]
			line.position.z = front - (i * lineGap + distance) % (lineCount * lineGap)
		}
	}
}

/**
 * @returns The treadmill
 */
export function newTreadmill() {
	return new Treadmill()
}
