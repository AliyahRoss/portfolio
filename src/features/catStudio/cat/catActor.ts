// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three"
import { createHeart, createSleepLetter, floatUp } from "@/features/catStudio/props/catProps"
import type { Seat } from "@/features/catStudio/seats/seat"
import { createSeat } from "@/features/catStudio/seats/seats"
import { newCollar, type Collar } from "@/shared/catModel/catCollar"
import { newCatHead, type CatHead } from "@/shared/catModel/catHead"
import type { CatLook } from "@/shared/catModel/catLooks"
import { MotionName, findMotion } from "@/shared/catMotions/catMotions"
import { CatName } from "@/shared/cats/catName"
import { limit } from "@/shared/helpers/numbers"
import { newMovingCat, type MovingCat, type Scene } from "./movingCat"
import { newSittingCat, type SittingCat } from "./sittingCat"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const nuzzling = { pace: 7, reach: 0.16 } // How a happy cat leans its head to one side and the other.

const mostLook = 0.6 // How far a sitting cat turns its head to follow the mouse, in radians.

export const petTime = 2.2 // How long a cat enjoys being petted, in seconds.

const stillMoment = 0.7 // The moment that hearts and letters show to visitors who asked for less motion, in seconds.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// One of my cats on its own seat, ready to do any of the motions.
export class CatActor {
	readonly group = new Group()
	readonly name: CatName
	readonly target = createTarget()

	private readonly collar: Collar | null
	private readonly head: CatHead
	private readonly hearts = [createHeart(), createHeart(), createHeart()]
	private readonly letters = [createSleepLetter(), createSleepLetter(), createSleepLetter()]
	private readonly moving: MovingCat
	private readonly seat: Seat
	private readonly sitting: SittingCat

	private began = 0 // When the motion started, in seconds.
	private motionName = MotionName.sit
	private pettedAt = -petTime

	private seatTurn = 0
	private readonly sitYaw: number // How far the cat turns to the side when it sits.
	private yaw: number

	constructor(look: CatLook) {
		const { name, yaw } = look
		this.name = name
		this.sitYaw = yaw
		this.yaw = yaw
		this.collar = newCollar(name)
		this.head = newCatHead(look)
		this.moving = newMovingCat(look, this.head, this.collar)
		this.seat = createSeat(name)
		this.sitting = newSittingCat(look, this.head)
		this.group.add(
			this.sitting.group,
			this.moving.group,
			this.seat.group,
			this.moving.chip,
			this.moving.moth.group,
			this.moving.treadmill.group,
			this.target,
			...this.hearts,
			...this.letters
		)
		this.play(MotionName.sit, 0)
	}

	/**
	 * @param scene - The moment
	 */
	draw(scene: Scene) {
		const { isStill, now, passed } = scene
		const { group, seat } = this
		const isPetted = now - this.pettedAt < petTime
		const speed = isStill ? 1 : 1 - Math.exp(-passed * 12)
		group.rotation.y += (this.yaw - group.rotation.y) * speed
		seat.group.rotation.y += (this.seatTurn - seat.group.rotation.y) * speed
		const areEyesShut = this.drawCat(scene)
		this.head.shutEyes(isPetted || areEyesShut)
		this.head.group.rotation.z = this.findNuzzle(scene)
		const time = isStill ? stillMoment : now
		if (seat.fire) seat.fire.burn(time)
		this.drawSigns(time, isPetted)
	}

	/**
	 * @returns What the cat is doing
	 */
	motion() {
		return findMotion(this.motionName)
	}

	/**
	 * @param now - The time, in seconds
	 */
	pet(now: number) {
		this.pettedAt = now
	}

	/**
	 * @param next - What the cat does next
	 * @param now - The time, in seconds
	 */
	play(next: MotionName, now: number) {
		const { yaw: bestYaw = this.sitYaw } = findMotion(next)
		const wasSolid = this.isSolid()
		const { seat, yaw } = this.seat.pickTurns(next, bestYaw)
		this.motionName = next
		this.began = now
		this.seatTurn = seat
		this.yaw = yaw
		const isSolid = this.isSolid()
		this.moving.play(next, !wasSolid && !isSolid)
		this.moving.group.visible = !isSolid
		this.sitting.group.visible = isSolid
		// The hunt takes place on the floor
		this.seat.group.visible = next !== MotionName.hunt
		this.head.group.rotation.set(0, 0, 0)
		if (isSolid) this.sit()
		else this.moving.takeHead()
	}

	/**
	 * @param by - How far to turn the cat, in radians
	 */
	turn(by: number) {
		this.yaw += by
	}

	/**
	 * @param scene - The moment
	 * @returns Whether its eyes are shut
	 */
	private drawCat(scene: Scene) {
		if (this.isSolid()) return this.drawSitting(scene)
		return this.moving.draw(this.motionName, scene, scene.now - this.began)
	}

	/**
	 * @param time - The time, in seconds
	 * @param isPetted - Whether the hearts show
	 */
	private drawSigns(time: number, isPetted: boolean) {
		const { group, hearts, letters, seat } = this
		for (let i = 0, len = hearts.length; i < len; i++) hearts[i].visible = isPetted
		for (let i = 0, len = letters.length; i < len; i++) {
			const letter = letters[i]
			letter.visible = this.motionName === MotionName.nap && !isPetted
		}
		// They always face the visitor
		const signs = [...hearts, ...letters]
		for (let i = 0, len = signs.length; i < len; i++) signs[i].rotation.y = -group.rotation.y
		floatUp(hearts, time * 1.6, [2, 18, Math.max(14, seat.front)])
		floatUp(letters, time, [8, 13, Math.max(6, seat.front)])
	}

	/**
	 * @param scene - The moment
	 * @returns Whether its eyes are shut
	 */
	private drawSitting({ isStill, mouse, now, passed }: Scene) {
		const { rotation } = this.head.group
		const facing = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw))
		const isLoaf = this.motionName === MotionName.loaf
		const canLook = !isLoaf && Math.abs(facing) < 1.4 && !isStill
		const goal = canLook ? limit(mouse * 0.8 - facing, -mostLook, mostLook) : 0
		const time = isStill ? 0 : now - this.began
		rotation.y += (goal - rotation.y) * (1 - Math.exp(-passed * 4))
		if (isLoaf) return this.sitting.breathe(time)
		return !isStill && this.sitting.blink(now)
	}

	/**
	 * @param scene - The moment
	 * @returns How far a petted cat leans its head to the side, in radians
	 */
	private findNuzzle({ isStill, now }: Scene) {
		const time = now - this.pettedAt
		if (isStill || time >= petTime) return 0
		return Math.sin(time * nuzzling.pace) * nuzzling.reach * (1 - time / petTime)
	}

	/**
	 * @returns Whether the cat shows its solid model
	 */
	private isSolid() {
		const isSmallLoaf = this.motionName === MotionName.loaf && this.name === CatName.muffin
		return this.motionName === MotionName.sit || isSmallLoaf
	}

	private sit() {
		this.sitting.takeHead()
		if (!this.collar) return
		this.collar.sit()
		this.sitting.group.add(this.collar.group)
	}
}

/**
 * @param look - The cat
 * @returns The cat, sitting on its seat
 */
export function newCatActor(look: CatLook) {
	return new CatActor(look)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns A simple box around everything, to find out whether the visitor points at the cat
 */
function createTarget() {
	const target = new Mesh(new BoxGeometry(40, 66, 44), new MeshBasicMaterial())
	target.position.y = 9
	target.visible = false
	return target
}
