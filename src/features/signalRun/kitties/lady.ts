// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Group } from "three"
import { AttackKind, type Attack } from "@/features/signalRun/attacks/attack"
import type { Run } from "@/features/signalRun/rules/run"
import type { Backstage, Moment } from "@/features/signalRun/scene/backstage"
import type { Pose } from "@/shared/catMotions/catPoses"
import { CatName } from "@/shared/cats/catName"
import { ease } from "@/shared/helpers/numbers"
import { createArm } from "./arm"
import type { Hideout } from "./hideout"
import { Performer, type Part } from "./performer"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const armScale = { length: 2.35, thickness: 2.1 }
const shoulder = { high: 23, low: 9, x: 45 }
const slamTimes = { down: 0.3, falls: 0.5 } // In seconds before the spark is there.

const part: Part = {
	delay: 0.37,
	first: { at: 150, side: -1 },
	lane: 0,
	last: { across: -44, away: -14, yaw: 0.95 }
}

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Lady stays in her box. Her arm is long enough for the whole road.
export class Lady extends Performer {
	private readonly arm: Group = createArm()

	constructor(backstage: Backstage) {
		super(CatName.lady, part, backstage)
		backstage.world.add(this.arm)
	}

	/**
	 * @param run - The run
	 * @param moment - The time
	 * @param others - The boxes of the other kitties
	 */
	override draw(run: Run, moment: Moment, others: readonly Hideout[]) {
		this.arm.visible = false
		super.draw(run, moment, others)
	}

	/**
	 * @param now - The time, in seconds
	 */
	protected override celebrate(now: number) {
		super.celebrate(now)
		this.kitty.meow(Math.sin(now * 1.3) > 0.6)
	}

	/**
	 * Lady doesn't wash herself in front of strangers. She complains.
	 *
	 * @param pose - How she sits
	 * @param mood - What she feels like, from -1 to 1
	 * @returns How she sits now
	 */
	protected override fidget(pose: Pose, mood: number) {
		this.kitty.meow(mood < -0.8)
		return pose
	}

	/**
	 * @param attack - The slam or the swipe
	 * @param hideout - Her box
	 * @param run - The run
	 * @param moment - The time
	 */
	protected perform(attack: Attack, { side }: Hideout, run: Run, { now }: Moment) {
		const { arm, kitty } = this
		const wait = run.getWait(attack.at)
		const reach = this.findEntry(wait)
		const isHigh = attack.kind === AttackKind.swipe
		const height = isHigh ? shoulder.high : shoulder.low
		const turn = side > 0 ? Math.PI : 0 // On the right side of the road, the same arm is turned around.
		arm.position.set(side * shoulder.x, height, run.far - attack.at)
		arm.rotation.set(0, turn, findArmAngle(attack.kind, wait, now))
		arm.scale.set(armScale.length * reach, armScale.thickness, armScale.thickness)
		arm.visible = reach > 0
		kitty.meow(wait < 1.2)
		kitty.pose({ ...kitty.sitting, look: side * -24, nod: 12, tailSide: Math.sin(now * 14) * 14, tailUp: 40 })
	}
}

/**
 * @param backstage - What's needed to put her into the scene
 * @returns Lady and her boxes
 */
export function newLady(backstage: Backstage) {
	return new Lady(backstage)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param kind - The slam or the swipe
 * @param wait - How long until the spark is there, in seconds
 * @param now - The time, in seconds
 * @returns How far up the arm points, in radians
 */
function findArmAngle(kind: AttackKind, wait: number, now: number) {
	if (kind === AttackKind.swipe) return Math.sin(now * 9) * 0.035
	const lifted = 1 - ease(slamTimes.falls, slamTimes.down, wait)
	return lifted * (1.02 + Math.sin(now * 18) * 0.05)
}
