// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Group } from "three"
import type { Attack } from "@/features/signalRun/attacks/attack"
import type { Run } from "@/features/signalRun/rules/run"
import type { Backstage } from "@/features/signalRun/scene/backstage"
import type { CatName } from "@/shared/cats/catName"
import { newHideout, type Hideout, type HideoutSpot } from "./hideout"
import { createHideoutBox } from "./hideoutBoxes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const behind = 125 // A box is taken away once it's this far behind the spark.
const farthest = 960 // New boxes appear this far ahead, inside the fog.
const gaps = { others: 90, own: 520 } // How far apart boxes are, at least.
const readyTime = 2.7 // A kitty goes to the box of its next attack this long before the spark is there, in seconds.
const trapRoom = 75 // Around the trap at the end of a run, there's no other box.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// All the boxes of one kitty along the road, from near to far.
export class HideoutRow {
	private hideouts: Hideout[] = []
	private readonly spareBoxes: Group[] = []

	constructor(
		private readonly name: CatName,
		private readonly backstage: Backstage
	) {}

	/**
	 * @param spot - Where the box goes, and what happens there
	 */
	add(spot: HideoutSpot) {
		const { backstage: { surfaces, world }, hideouts, name, spareBoxes } = this
		const box = spareBoxes.pop() || createHideoutBox(name, surfaces)
		box.visible = true
		world.add(box)
		hideouts.push(newHideout(box, spot))
	}

	/**
	 * Adds a box far ahead, unless there's no room for it.
	 *
	 * @param far - How far the spark has run
	 * @param others - The boxes of the other kitties
	 */
	addAhead(far: number, others: readonly Hideout[]) {
		const at = far + farthest
		const side = this.backstage.dice.pick([-1, 1])
		const last = this.hideouts.at(-1)
		const isNearOwn = Boolean(last) && at - Number(last && last.at) <= gaps.own
		const isTaken = others.find((other) => other.side === side && Math.abs(other.at - at) < gaps.others)
		if (!isNearOwn && !isTaken) this.add({ at, attack: null, bottom: 0, side })
	}

	/**
	 * @param run - The run
	 * @returns The box that the kitty wants to be in. An attack comes first.
	 */
	choose(run: Run) {
		const attack = this.hideouts.find((hideout) => {
			return hideout.attack && run.far - hideout.at < behind && run.getWait(hideout.at) < readyTime
		})
		return attack || this.hideouts[0] || null
	}

	clear() {
		while (this.hideouts.length) this.dropFirst()
	}

	/**
	 * @param far - How far the spark has run
	 */
	draw(far: number) {
		const { hideouts } = this
		for (let i = 0, len = hideouts.length; i < len; i++) {
			const { at, bottom, box } = hideouts[i]
			box.position.set(hideouts[i].getX(), bottom, far - at)
		}
	}

	/**
	 * @param far - How far the spark has run
	 */
	dropPassed(far: number) {
		const { hideouts } = this
		if (hideouts.length && far - hideouts[0].at > behind) this.dropFirst()
	}

	// The boxes stay, but nobody attacks from them anymore.
	forgetAttacks() {
		const { hideouts } = this
		for (let i = 0, len = hideouts.length; i < len; i++) hideouts[i].attack = null
	}

	/**
	 * @param hideout - A box
	 * @returns Whether it's still on the road
	 */
	has(hideout: Hideout) {
		return this.hideouts.includes(hideout)
	}

	/**
	 * @param attack - An attack
	 * @returns Whether there's a box for it
	 */
	hasAttack(attack: Attack) {
		return Boolean(this.hideouts.find((hideout) => hideout.attack === attack))
	}

	/**
	 * @returns The boxes on the road
	 */
	list(): readonly Hideout[] {
		return this.hideouts
	}

	/**
	 * @param far - How far the spark has run
	 */
	makeRoom(far: number) {
		const { hideouts } = this
		for (let i = 0, len = hideouts.length; i < len; i++) {
			const { at, box } = hideouts[i]
			box.visible = Math.abs(far - at) > trapRoom
		}
	}

	private dropFirst() {
		const hideout = this.hideouts.shift()
		if (!hideout) return
		hideout.box.visible = false
		this.spareBoxes.push(hideout.box)
	}
}

/**
 * @param name - The kitty
 * @param backstage - What's needed to put boxes into the scene
 * @returns The row, without any boxes
 */
export function newHideoutRow(name: CatName, backstage: Backstage) {
	return new HideoutRow(name, backstage)
}
