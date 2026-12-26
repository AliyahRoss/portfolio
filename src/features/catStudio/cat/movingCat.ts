// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group } from "three"
import { createChip, tiny } from "@/features/catStudio/props/catProps"
import { newMoth } from "@/features/catStudio/props/moth"
import { newTreadmill } from "@/features/catStudio/props/treadmill"
import type { Collar } from "@/shared/catModel/catCollar"
import type { CatHead } from "@/shared/catModel/catHead"
import type { CatLook } from "@/shared/catModel/catLooks"
import { newCatRig, type CatRig } from "@/shared/catModel/catRig"
import { MotionName, findMotion } from "@/shared/catMotions/catMotions"
import { mixPoses, type CatBody, type Pose } from "@/shared/catMotions/catPoses"
import { moveChip } from "@/shared/catMotions/knocking"
import { CatName } from "@/shared/cats/catName"
import { ease } from "@/shared/helpers/numbers"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const changeTime = 0.4 // How long a cat takes from one pose to the next, in seconds.

const slowest = 3 // The treadmill only shows when the cat is faster than this.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// A cat with joints, and the things it plays with.
export class MovingCat {
	readonly chip = createChip()
	readonly group = new Group()
	readonly moth = newMoth()
	readonly treadmill = newTreadmill()

	private readonly body: CatBody
	private readonly collar: Collar | null
	private readonly head: CatHead
	private readonly rig: CatRig

	private distance = 0 // How far it has walked.
	private lastPose: Pose | null = null
	private startPose: Pose | null = null // The pose that it slowly changes from, if there is one.
	private turned = 0 // How far it has turned around, in radians.

	constructor(look: CatLook, head: CatHead, collar: Collar | null) {
		const { build: { gap, shin, thigh }, name } = look
		this.collar = collar
		this.head = head
		this.rig = newCatRig(look)
		this.group.add(this.rig.root)
		this.body = { gap, isSmall: name === CatName.muffin, legLength: thigh + shin, sit: this.rig.findSit() }
	}

	/**
	 * @param name - What the cat does
	 * @param scene - The moment
	 * @param sinceStart - How long it has been doing it, in seconds
	 * @returns Whether its eyes are shut
	 */
	draw(name: MotionName, { isStill, now, passed }: Scene, sinceStart: number) {
		const { highlight, length, pose: findPoseAt } = findMotion(name)
		if (!findPoseAt) return false
		const time = findTime(sinceStart, length, isStill, highlight)
		const pose = this.changePose(findPoseAt(time, this.body), sinceStart, isStill)
		if (pose.spin && !isStill) this.turned += pose.spin * passed
		else this.turned *= Math.exp(-passed * 6)
		if (!isStill) this.distance += pose.speed * passed
		this.treadmill.roll(this.distance)
		this.treadmill.group.visible = pose.speed > slowest
		// Measured at full size, to find the ground
		this.group.scale.setScalar(1)
		this.rig.bend(pose, this.turned)
		if (this.collar) this.collar.bend(pose)
		this.group.scale.setScalar(this.drawToys(name, time, now, findSize(time, length, isStill)))
		return pose.eyesShut > 0.5
	}

	/**
	 * @param name - What the cat does next
	 * @param isMoving - Whether it was already moving, and not sitting
	 */
	play(name: MotionName, isMoving: boolean) {
		const canChange = isMoving && !findMotion(name).length
		this.startPose = canChange ? this.lastPose : null
		this.turned = Math.atan2(Math.sin(this.turned), Math.cos(this.turned))
		this.chip.visible = name === MotionName.knockOff
		this.moth.group.visible = name === MotionName.hunt
		this.treadmill.group.visible = false
	}

	takeHead() {
		this.head.group.position.set(0, 0, 0)
		this.rig.neck.add(this.head.group)
		if (this.collar) this.rig.bib.add(this.collar.group)
	}

	/**
	 * @param next - The pose it should have
	 * @param sinceStart - How long the motion has been going on, in seconds
	 * @param isStill - Whether the visitor asked for less motion
	 * @returns The pose on the way there
	 */
	private changePose(next: Pose, sinceStart: number, isStill: boolean) {
		const share = isStill ? 1 : ease(0, changeTime, sinceStart)
		const pose = this.startPose ? mixPoses(this.startPose, next, share) : next
		if (share === 1) this.startPose = null
		this.lastPose = pose
		return pose
	}

	/**
	 * @param name - What the cat does
	 * @param time - The time in the motion, in seconds
	 * @param now - The time, in seconds
	 * @param size - How large everything is, from 0 to 1
	 * @returns How large the cat is
	 */
	private drawToys(name: MotionName, time: number, now: number, size: number) {
		if (name === MotionName.hunt) this.moth.fly(time, now)
		if (name !== MotionName.knockOff) return size
		const { forward, turn, up } = moveChip(time)
		this.chip.position.set(2.5, up, forward)
		this.chip.rotation.x = turn
		this.chip.scale.setScalar(size)
		// Only the chip comes and goes. The cat stays.
		return 1
	}
}

/**
 * @param look - The cat
 * @param head - Its head
 * @param collar - Its collar, if it wears one
 * @returns The cat
 */
export function newMovingCat(look: CatLook, head: CatHead, collar: Collar | null) {
	return new MovingCat(look, head, collar)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// What a cat needs to know for each picture.
export type Scene = {
	isStill: boolean
	mouse: number // Where the mouse is, from -1 on the left to 1 on the right.
	now: number // The time, in seconds.
	passed: number // The time since the last picture.
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param time - The time in the motion, in seconds
 * @param length - How long the motion takes, if it ends
 * @param isStill - Whether the visitor asked for less motion
 * @returns How large the cat is. It shrinks before a motion starts over, and grows again after.
 */
function findSize(time: number, length: number | undefined, isStill: boolean) {
	if (isStill || !length) return 1
	return Math.max(tiny, ease(-0.02, 0.16, time) * (1 - ease(length - 0.14, length, time)))
}

/**
 * @param sinceStart - How long the motion has been going on, in seconds
 * @param length - How long it takes, if it ends
 * @param isStill - Whether the visitor asked for less motion
 * @param highlight - Its best moment
 * @returns The time in the motion, which starts over at the end
 */
function findTime(sinceStart: number, length: number | undefined, isStill: boolean, highlight: number) {
	if (isStill) return highlight
	if (length) return sinceStart % length
	return sinceStart
}
