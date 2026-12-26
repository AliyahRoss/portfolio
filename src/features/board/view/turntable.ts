// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { slide, zoomAt } from "@/shared/models/pictureZoom"
import type { Look } from "./boardCamera"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const center = { x: 0.5, y: 0.5 }
export const firstLook: Look = { pitch: 0.68, x: 0, y: 0, yaw: -0.5, zoom: 1 }

const fullTurn = 2 * Math.PI
const introTurn = 2 // How far around the board is when it turns into place, in radians. That shows that it can turn.
const leastTip = 0.25 // The lights can be seen if the board is tipped at least this far, from 0 to 1.

const closeEnough = 0.002 // Two looks closer than this are the same.
// How quickly the board follows: slowly at first, and faster once the visitor turns it.
const paces = { intro: 2.6, visitor: 11 }

// How far the board turns for each pixel that someone drags it, in radians.
const dragTurn = { across: 0.009, down: 0.007 }
const step = Math.PI / 8 // How far one press of an arrow turns the board, in radians.
const zoomStep = 1.4

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Turns and zooms the board, and moves it there smoothly.
export class Turntable {
	goal = firstLook // How it looks once it comes to rest.
	look: Look
	private readonly isStill: boolean
	private pace = paces.intro

	constructor(isStill: boolean) {
		this.isStill = isStill
		this.look = isStill ? firstLook : { ...firstLook, yaw: firstLook.yaw - introTurn }
	}

	/**
	 * @param seconds - The time since the last frame
	 */
	advance(seconds: number) {
		this.look = moveCloser(this.look, this.goal, 1 - Math.exp(-this.pace * seconds))
	}

	/**
	 * @param across - How far someone dragged it to the right, in pixels
	 * @param down - How far they dragged it down
	 */
	drag(across: number, down: number) {
		const { pitch, yaw } = this.goal
		// Behind the board, left and right trade places
		const direction = Math.cos(pitch) < 0 ? -1 : 1
		const next = { pitch: pitch + down * dragTurn.down, yaw: yaw - across * direction * dragTurn.across }
		this.aim({ ...this.goal, ...next }, false)
	}

	/**
	 * @returns Whether it has come to rest
	 */
	isResting() {
		return this.look === this.goal
	}

	/**
	 * @param growth - How much further apart two fingers are
	 * @param spot - The place between them, from 0 to 1 across and down
	 * @param across - How far they moved to the right. 1 is the width of the picture.
	 * @param down - How far they moved down
	 */
	pinch(growth: number, spot: { x: number, y: number }, across: number, down: number) {
		this.aim(zoomAt(slide(this.goal, across, down), growth, spot), false)
	}

	// Shows the whole board, and turns it over if its lights can't be seen.
	showTop() {
		const { pitch, yaw } = this.goal
		const whole = { ...this.goal, x: 0, y: 0, zoom: 1 }
		const isTopVisible = Math.sin(pitch) > leastTip
		const top = { ...whole, pitch: turnBack(pitch, firstLook.pitch), yaw: turnBack(yaw, firstLook.yaw) }
		const next = isTopVisible ? whole : top
		this.aim(next, true)
	}

	/**
	 * @param across - How many steps to the right
	 * @param down - How many steps down
	 */
	turn(across: number, down: number) {
		const { pitch, yaw } = this.goal
		this.aim({ ...this.goal, pitch: pitch + down * step, yaw: yaw + across * step }, true)
	}

	/**
	 * @param factor - How much larger the picture gets
	 * @param spot - The place that stays, from 0 to 1 across and down
	 */
	zoom(factor: number, spot: { x: number, y: number }) {
		this.aim(zoomAt(this.goal, factor, spot), true)
	}

	/**
	 * @param steps - How many steps to zoom in, or out if it's below 0
	 */
	zoomSteps(steps: number) {
		this.zoom(zoomStep ** steps, center)
	}

	/**
	 * @param next - How it should look
	 * @param isSmooth - Whether it moves there little by little
	 */
	private aim(next: Look, isSmooth: boolean) {
		this.goal = next
		this.pace = paces.visitor
		if (this.isStill || !isSmooth) this.look = next
	}
}

/**
 * @param isStill - Whether the visitor asked for less motion
 * @returns The turntable. Without motion, the board is in place right away.
 */
export function newTurntable(isStill: boolean) {
	return new Turntable(isStill)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param from - The look now
 * @param to - The look to end with
 * @param share - How much of the way to go, from 0 to 1
 * @returns The new look. Once it's close enough, it's the one to end with.
 */
function moveCloser(from: Look, to: Look, share: number): Look {
	const _mix = (start: number, end: number) => start + (end - start) * share
	const isClose = Math.hypot(from.pitch - to.pitch, from.yaw - to.yaw, from.zoom - to.zoom) < closeEnough
	if (isClose) return to
	return {
		pitch: _mix(from.pitch, to.pitch),
		x: _mix(from.x, to.x),
		y: _mix(from.y, to.y),
		yaw: _mix(from.yaw, to.yaw),
		zoom: _mix(from.zoom, to.zoom)
	}
}

/**
 * @param angle - An angle, which can be more than a full turn
 * @param first - The angle to go back to
 * @returns The closest angle that looks the same as the first one
 */
function turnBack(angle: number, first: number) {
	return first + Math.round((angle - first) / fullTurn) * fullTurn
}
