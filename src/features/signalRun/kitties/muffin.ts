// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Group } from "three"
import { AttackKind, type Attack } from "@/features/signalRun/attacks/attack"
import { settledAt } from "@/features/signalRun/attacks/block"
import type { Run } from "@/features/signalRun/rules/run"
import type { Backstage, Moment } from "@/features/signalRun/scene/backstage"
import { loaf } from "@/shared/catMotions/resting"
import { walk } from "@/shared/catMotions/running"
import { CatName } from "@/shared/cats/catName"
import { ease, limit, mix } from "@/shared/helpers/numbers"
import type { Hideout, HideoutSpot } from "./hideout"
import { createPerch, perchHeight } from "./hideoutBoxes"
import { Performer, type Part } from "./performer"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const pushTime = { from: 1.75, length: 0.5 } // In seconds.
const settleTime = 0.2 // How long the box takes to drop around her, in seconds.
const wearing = { bounce: 1.6, height: 13, pace: 15, tilt: 0.07 } // How the box moves while she walks in it.

const part: Part = {
	delay: 0.74,
	first: { at: 265, side: 1 },
	lane: 1,
	last: { across: 38, away: -10, yaw: -1 }
}

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Muffin wears her box when she blocks the road, and sits on top of another one when she pushes things down.
export class Muffin extends Performer {
	private readonly perch: Group

	constructor(backstage: Backstage) {
		super(CatName.muffin, part, backstage)
		this.perch = createPerch(backstage.surfaces)
		backstage.world.add(this.perch)
	}

	/**
	 * @param run - The run
	 * @param moment - The time
	 * @param others - The boxes of the other kitties
	 */
	override draw(run: Run, moment: Moment, others: readonly Hideout[]) {
		super.draw(run, moment, others)
		const { perch, shown } = this
		perch.visible = Boolean(shown && shown.bottom) && run.isRunning()
		if (shown) perch.position.set(shown.getX(), 0, run.far - shown.at)
	}

	/**
	 * @param attack - An attack
	 * @returns Where the box for it goes
	 */
	protected override findHideout(attack: Attack): HideoutSpot {
		const bottom = attack.kind === AttackKind.push ? perchHeight : 0
		return { ...super.findHideout(attack), bottom }
	}

	/**
	 * @param attack - What she does
	 * @param hideout - Her box
	 * @param run - The run
	 * @param moment - The time
	 */
	protected perform(attack: Attack, hideout: Hideout, run: Run, { now }: Moment) {
		switch (attack.kind) {
			case AttackKind.block: this.blockRoad(attack, hideout, run, now); break
			case AttackKind.push: this.pushDown(run.getWait(attack.at), hideout.side); break
		}
	}

	/**
	 * @param attack - The block
	 * @param hideout - Her box
	 * @param run - The run
	 * @param now - The time, in seconds
	 */
	private blockRoad(attack: Attack, hideout: Hideout, run: Run, now: number) {
		const { kitty } = this
		const { position } = kitty.group
		const wait = run.getWait(attack.at)
		const share = this.findEntry(wait)
		const isSettled = wait < settledAt
		const pose = isSettled ? { ...loaf(0), lower: 2 } : walk(now * 2.4)
		position.x = mix(hideout.getX(), attack.x, share)
		position.y = Math.sin(share * Math.PI) * 9
		kitty.pose(pose)
		kitty.meow(isSettled && wait > 0)
		this.wearBox(hideout, share, wait, now)
		this.stepAside(run.runner)
		if (position.z > 14) hideout.box.position.copy(position)
	}

	/**
	 * @param wait - How long until the spark is there, in seconds
	 * @param side - The side of the road she's on
	 */
	private pushDown(wait: number, side: number) {
		const { kitty } = this
		const push = Math.sin(limit((pushTime.from - wait) / pushTime.length, 0, 1) * Math.PI)
		const paw = side > 0 ? "frontRight" : "frontLeft"
		if (push > 0)
			kitty.pose({ ...kitty.sitting, [paw]: -4 - 90 * push, [`${paw}Shin`]: -2 - 105 * push, tilt: 14 * push })
	}

	/**
	 * The box hangs around her while she walks, and drops when she sits down.
	 *
	 * @param hideout - Her box
	 * @param share - How far she has come out, from 0 to 1
	 * @param wait - How long until the spark is there, in seconds
	 * @param now - The time, in seconds
	 */
	private wearBox({ box }: Hideout, share: number, wait: number, now: number) {
		const { bounce, height, pace, tilt } = wearing
		const { x, y } = this.kitty.group.position
		const settled = ease(settledAt, settledAt - settleTime, wait)
		const lifted = share * height + Math.abs(Math.sin(now * pace)) * bounce
		box.position.x = x
		box.position.y = y + lifted * (1 - settled)
		box.rotation.z = Math.sin(now * pace) * tilt * (1 - settled)
	}
}

/**
 * @param backstage - What's needed to put her into the scene
 * @returns Muffin and her boxes
 */
export function newMuffin(backstage: Backstage) {
	return new Muffin(backstage)
}
