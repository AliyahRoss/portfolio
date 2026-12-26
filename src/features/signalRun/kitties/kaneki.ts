// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Attack } from "@/features/signalRun/attacks/attack"
import { pounceTimes } from "@/features/signalRun/attacks/pounce"
import type { Run } from "@/features/signalRun/rules/run"
import type { Backstage, Moment } from "@/features/signalRun/scene/backstage"
import { crouch, mixPoses } from "@/shared/catMotions/catPoses"
import { CatName } from "@/shared/cats/catName"
import { ease, limit, mix } from "@/shared/helpers/numbers"
import type { Hideout, HideoutSpot } from "./hideout"
import { landed, leap } from "./kittyPoses"
import { Performer, seatHeight, type Part } from "./performer"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const crouchHeight = 5 // How much higher he is when he gets ready.
const leapHeight = 46
const leapRoom = 40 // His box is this much further away than the place he jumps to.
const leapTimes = { crouch: 1.6, start: 1.2 } // In seconds before the spark is there.

const part: Part = {
	delay: 0,
	first: { at: 118, side: 1 },
	lane: -1,
	last: { across: 0, away: -38, yaw: 0 }
}

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Kaneki leaps right out of his box.
export class Kaneki extends Performer {
	constructor(backstage: Backstage) {
		super(CatName.kaneki, part, backstage)
	}

	/**
	 * @param now - The time, in seconds
	 * @returns A pose that pats the spark on the head
	 */
	protected override findHappyPose(now: number) {
		const pat = this.findPat(now)
		return { ...super.findHappyPose(now), frontLeft: -4 - pat * 50, frontLeftShin: -2 - pat * 62 }
	}

	/**
	 * @param attack - An attack
	 * @returns Where the box for it goes
	 */
	protected override findHideout(attack: Attack): HideoutSpot {
		const spot = super.findHideout(attack)
		return { ...spot, at: spot.at + leapRoom }
	}

	/**
	 * @param attack - The pounce
	 * @param hideout - His box
	 * @param run - The run
	 * @param moment - The time
	 */
	protected perform(attack: Attack, hideout: Hideout, run: Run, { now }: Moment) {
		const wait = run.getWait(attack.at)
		const share = limit((leapTimes.start - wait) / (leapTimes.start - pounceTimes.landed), 0, 1)
		if (share > 0) this.leap(attack, hideout, run, share)
		else if (wait <= leapTimes.crouch) this.getReady(now)
	}

	/**
	 * @param now - The time, in seconds
	 */
	private getReady(now: number) {
		const { kitty } = this
		kitty.group.position.y += crouchHeight
		kitty.pose({ ...crouch, wiggle: Math.sin(now * 26) * 9 })
	}

	/**
	 * @param attack - The pounce
	 * @param hideout - His box
	 * @param run - The run
	 * @param share - How far he is, from 0 to 1
	 */
	private leap(attack: Attack, hideout: Hideout, { far, runner }: Run, share: number) {
		const { kitty } = this
		const { position, rotation } = kitty.group
		position.set(
			mix(hideout.getX(), attack.x, ease(0, 1, share)),
			mix(seatHeight + crouchHeight, 0, share ** 2) + Math.sin(share * Math.PI) * leapHeight,
			far - mix(hideout.at, attack.at, share)
		)
		rotation.y *= 1 - share
		kitty.pose(mixPoses(leap, landed, ease(0.8, 1, share)))
		kitty.meow(share > 0.1)
		if (share === 1) this.stepAside(runner)
	}
}

/**
 * @param backstage - What's needed to put him into the scene
 * @returns Kaneki and his boxes
 */
export function newKaneki(backstage: Backstage) {
	return new Kaneki(backstage)
}
