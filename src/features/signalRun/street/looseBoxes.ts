// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Group } from "three"
import type { Hideout } from "@/features/signalRun/kitties/hideout"
import { createLooseBox, createPile } from "@/features/signalRun/models/cardboard"
import type { Backstage } from "@/features/signalRun/scene/backstage"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const count = 12
const first = 290 // Where the first one is when a run begins.
const gap = 175
const pileLuck = 0.3 // How often it's a pile and not one box.
const passed = 100 // A box moves to the far end once it's this far behind the spark.
const room = 64 // How much room the box of a kitty needs.
const roadside = 68 // How far they are from the middle of the road.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The cardboard boxes beside the road that nobody hides in.
export class LooseBoxes {
	private readonly boxes: readonly LooseBox[]

	constructor(
		private readonly backstage: Backstage
	) {
		const { dice, surfaces, world } = backstage
		this.boxes = Array.from({ length: count }, (_, index) => {
			const shapes = dice.isLucky(pileLuck) ? createPile(dice) : createLooseBox(dice)
			return { at: findStart(index), group: shapes.build(surfaces), side: index % 2 * 2 - 1 }
		})
		world.add(...this.boxes.map(({ group }) => group))
	}

	/**
	 * @param far - How far the spark has run
	 * @param hideouts - The boxes of the kitties
	 */
	draw(far: number, hideouts: readonly Hideout[]) {
		const { boxes } = this
		for (let i = 0, len = boxes.length; i < len; i++) this.drawBox(boxes[i], far, hideouts)
	}

	// Goes back to where a run begins.
	reset() {
		const { boxes } = this
		for (let i = 0, len = boxes.length; i < len; i++) boxes[i].at = findStart(i)
	}

	/**
	 * @param box - The box
	 * @param far - How far the spark has run
	 * @param hideouts - The boxes of the kitties
	 */
	private drawBox(box: LooseBox, far: number, hideouts: readonly Hideout[]) {
		const { dice } = this.backstage
		const { group, side } = box
		while (far - box.at > passed) {
			box.at += count / 2 * gap
			group.rotation.y = dice.between(-0.3, 0.3)
		}
		group.position.set(side * roadside, 0, far - box.at)
		group.visible = !hideouts.find((hideout) => hideout.side === side && Math.abs(hideout.at - box.at) < room)
	}
}

/**
 * @param backstage - What's needed to put boxes into the scene
 * @returns The boxes, at the start of a run
 */
export function newLooseBoxes(backstage: Backstage) {
	return new LooseBoxes(backstage)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type LooseBox = {
	at: number // How far along the road it is.
	group: Group
	side: number
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param index - Which box it is
 * @returns Where it is when a run begins. The two sides take turns.
 */
function findStart(index: number) {
	return first + index * gap / 2
}
