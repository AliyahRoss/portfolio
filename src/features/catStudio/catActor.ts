// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { BoxGeometry, Color, Group, Mesh, MeshBasicMaterial } from "three"
import { limit } from "@/shared/numbers"
import { bendCat, bendCollar, findSit } from "./bendCat"
import { createCollar } from "./catCollar"
import { buildHead } from "./catHead"
import type { CatLook } from "./catLooks"
import { findMotion, moveChip, moveMoth, type CatBody, type MotionName } from "./catMotions"
import { ease, mixPoses, sway, type Pose } from "./catPoses"
import {
	createChip,
	createHeart,
	createMoth,
	createSleepLetter,
	createTreadmill,
	createWhiskers,
	floatUp
} from "./catProps"
import { createCatRig } from "./catRig"
import { createSeat } from "./catSeats"
import { choose, createCatMesh } from "./catShapes"
import { buildSittingBody, headPlaces } from "./sittingCats"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** How long a cat enjoys being petted, in seconds. */
export const petTime = 2.2

/** How far a sitting cat turns its head to follow the mouse, in radians. */
const mostLook = 0.6

/** Too small to see. A size of 0 would confuse three.js. */
const tiny = 0.001

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type CatActor = ReturnType<typeof createCatActor>

/** What a cat needs to know for each picture. */
export type Scene = {
	isStill: boolean
	/** Where the mouse is, from -1 on the left to 1 on the right. */
	mouse: number
	/** The time, in seconds. */
	now: number
	/** The time since the last picture. */
	passed: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates one of my cats on its own seat, ready to do any of the motions.
 *
 * @param look - The cat
 * @returns The cat, and what it can do
 */
export function createCatActor(look: CatLook) {
	const { build, coat, name } = look
	const { lids, voxels } = buildHead(name, coat)
	const chip = createChip()
	const collar = createCollar(name)
	const face = createCatMesh(voxels)
	const group = new Group()
	const head = new Group()
	const hearts = [createHeart(), createHeart(), createHeart()]
	const letters = [createSleepLetter(), createSleepLetter(), createSleepLetter()]
	const jointed = new Group()
	const rig = createCatRig(look)
	const seated = new Group()
	const sittingBody = createCatMesh(buildSittingBody(look)).mesh
	const seat = createSeat(name)
	// A simple box around everything, to find out which cat the visitor points at
	const target = new Mesh(new BoxGeometry(40, 66, 44), new MeshBasicMaterial())
	const { flap, moth } = createMoth()
	const { roll, treadmill } = createTreadmill()

	head.add(face.mesh, createWhiskers())
	jointed.add(rig.root)
	seated.add(sittingBody)
	target.position.y = 9
	target.visible = false
	group.add(seated, jointed, seat.group, chip, moth, treadmill, target, ...hearts, ...letters)

	const body: CatBody = {
		gap: build.gap,
		isSmall: name === "Muffin",
		legLength: build.thigh + build.shin,
		sit: findSit(rig)
	}
	let areEyesShut = false
	let began = 0
	let blinkAt = 2
	let distance = 0
	let lastPose: Pose | null = null
	let motionName: MotionName = "Sit"
	let pettedAt = -petTime
	let seatTurn = 0
	let startPose: Pose | null = null
	let turned = 0
	let yaw = look.yaw

	// The solid model is only for sitting, and for Muffin's loaf
	const _isSolid = () => motionName === "Sit" || (motionName === "Loaf" && body.isSmall)
	const _shutEyes = (isShut: boolean) => {
		if (areEyesShut === isShut) return
		areEyesShut = isShut
		for (const lid of lids) {
			const place = face.places.get(lid)
			if (place) face.mesh.setColorAt(place.index, new Color(choose(isShut, coat.base, place.color)))
		}
		if (face.mesh.instanceColor) face.mesh.instanceColor.needsUpdate = true
	}
	const _drawSolid = ({ isStill, mouse, now, passed }: Scene, isPetted: boolean) => {
		const facing = Math.atan2(Math.sin(yaw), Math.cos(yaw))
		const canLook = motionName === "Sit" && Math.abs(facing) < 1.4 && !isStill
		const goal = canLook ? limit(mouse * 0.8 - facing, -mostLook, mostLook) : 0
		const time = isStill ? 0 : now - began
		head.rotation.y += (goal - head.rotation.y) * (1 - Math.exp(-passed * 4))
		if (motionName === "Loaf") {
			const breath = sway(time, 0.25, 0)
			sittingBody.scale.set(1 + breath * 0.012, 1 + breath * 0.02, 1)
			head.position.y = headPlaces[name][1] + breath * 0.25
			_shutEyes(isPetted || time % 6 > 3.6)
			return
		}
		const isBlinking = now > blinkAt && !isStill
		if (now > blinkAt + 0.13) blinkAt = now + 2.5 + Math.random() * 4
		_shutEyes(isPetted || isBlinking)
	}
	const _drawJointed = ({ isStill, now, passed }: Scene, isPetted: boolean) => {
		const { highlight, length, pose: findPoseAt } = findMotion(motionName)
		if (!findPoseAt) return
		let size = 1
		let time = now - began
		if (isStill) time = highlight
		else if (length) {
			time %= length
			size = Math.max(tiny, ease(-0.02, 0.16, time) * (1 - ease(length - 0.14, length, time)))
		}

		let pose = findPoseAt(time, body)
		const share = isStill ? 1 : ease(0, 0.4, now - began)
		if (startPose) pose = mixPoses(startPose, pose, share)
		if (share === 1) startPose = null
		lastPose = pose
		if (pose.spin && !isStill) turned += pose.spin * passed
		else turned *= Math.exp(-passed * 6)
		if (!isStill) distance += pose.speed * passed
		roll(distance)
		treadmill.visible = pose.speed > 3
		if (motionName === "Knock it off") {
			const { forward, turn, up } = moveChip(time)
			chip.position.set(2.5, up, forward)
			chip.rotation.x = turn
			chip.scale.setScalar(size)
			size = 1
		}
		if (motionName === "Hunt") {
			const { turn, x, y, z } = moveMoth(time)
			moth.position.set(x, y, z)
			moth.rotation.y = turn
			flap(now)
		}
		jointed.scale.setScalar(1)
		bendCat(rig, pose, turned)
		if (collar) bendCollar(collar, pose)
		jointed.scale.setScalar(size)
		_shutEyes(isPetted || pose.eyesShut > 0.5)
	}
	const _play = (next: MotionName, now: number) => {
		const { length, yaw: bestYaw = look.yaw } = findMotion(next)
		const wasJointed = !_isSolid()
		motionName = next
		began = now
		const turns = seat.pickTurns(next, bestYaw)
		seatTurn = turns.seat
		yaw = turns.yaw
		const isSolid = _isSolid()
		startPose = wasJointed && !isSolid && !length ? lastPose : null
		turned = Math.atan2(Math.sin(turned), Math.cos(turned))
		chip.visible = next === "Knock it off"
		jointed.visible = !isSolid
		moth.visible = next === "Hunt"
		seated.visible = isSolid
		// The hunt takes place on the floor
		seat.group.visible = next !== "Hunt"
		treadmill.visible = false
		sittingBody.scale.setScalar(1)
		head.rotation.set(0, 0, 0)
		if (isSolid) {
			head.position.set(...headPlaces[name])
			seated.add(head)
		} else {
			head.position.set(0, 0, 0)
			rig.neck.add(head)
		}
		if (!collar) return
		if (isSolid) {
			collar.group.position.set(...collar.seated)
			seated.add(collar.group)
		} else rig.bib.add(collar.group)
	}
	_play("Sit", 0)

	return {
		draw: (scene: Scene) => {
			const { isStill, now, passed } = scene
			const sincePet = now - pettedAt
			const isPetted = sincePet < petTime
			const speed = isStill ? 1 : 1 - Math.exp(-passed * 12)
			group.rotation.y += (yaw - group.rotation.y) * speed
			seat.group.rotation.y += (seatTurn - seat.group.rotation.y) * speed
			if (_isSolid()) _drawSolid(scene, isPetted)
			else _drawJointed(scene, isPetted)
			// A happy cat leans its head to one side and the other
			const nuzzle = isPetted && !isStill ? Math.sin(sincePet * 7) * 0.16 * (1 - sincePet / petTime) : 0
			head.rotation.z = nuzzle
			const time = isStill ? 0.7 : now
			if (seat.animate) seat.animate(time)
			for (const heart of hearts) heart.visible = isPetted
			for (const letter of letters) letter.visible = motionName === "Nap" && !isPetted
			for (const sign of [...hearts, ...letters]) sign.rotation.y = -group.rotation.y
			floatUp(hearts, time * 1.6, [2, 18, Math.max(14, seat.front)])
			floatUp(letters, time, [8, 13, Math.max(6, seat.front)])
		},
		group,
		motion: () => findMotion(motionName),
		name,
		pet: (now: number) => { pettedAt = now },
		play: _play,
		target,
		turn: (by: number) => { yaw += by }
	}
}
