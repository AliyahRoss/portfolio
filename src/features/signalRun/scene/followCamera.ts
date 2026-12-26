// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { PerspectiveCamera, Vector3 } from "three"
import { laneWidth } from "@/features/signalRun/road/places"
import { Phase, type Run } from "@/features/signalRun/rules/run"
import type { Dice } from "@/shared/helpers/dice"
import { catchUp, mix } from "@/shared/helpers/numbers"
import { findRush } from "./rush"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const followPace = { over: 3.4, running: 11 }
const lens = { change: 7, dash: 13, rush: 6, tall: 78, wide: 56 } // How much it sees, in degrees.
const shaking = { fade: 2.6, size: 3.4 }
const sight = { far: 2400, near: 2 }
const tallScreen = 0.8 // A screen that's narrower than this, compared to its height, needs more distance.
const tilt = 0.0022 // How much it leans into a lane change.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The camera behind the spark.
export class FollowCamera {
	readonly camera = new PerspectiveCamera(lens.wide, 1, sight.near, sight.far)

	private readonly eye = new Vector3(0, 46, 84)
	private readonly look = new Vector3(0, 24, -90)
	private readonly nextEye = new Vector3()
	private readonly nextLook = new Vector3()
	private power = 0 // How much it shakes, from 0 to 1.

	constructor(
		private readonly dice: Dice,
		private readonly isCalm: boolean // Whether the visitor asked for less motion.
	) {}

	/**
	 * @param run - The run
	 * @param passed - The time since the last picture, in seconds
	 */
	draw(run: Run, passed: number) {
		const { camera, eye, isCalm, look, nextEye, nextLook } = this
		const pace = run.phase === Phase.over ? followPace.over : followPace.running
		const share = catchUp(pace, passed)
		this.power = Math.max(0, this.power - passed * shaking.fade)
		this.aim(run)
		camera.position.copy(eye.lerp(nextEye, share))
		camera.lookAt(look.lerp(nextLook, share))
		camera.fov = mix(camera.fov, this.findLens(run), catchUp(lens.change, passed))
		if (run.isRunning() && !isCalm) this.sway(run)
		camera.updateProjectionMatrix()
	}

	/**
	 * @param shape - How many times wider than tall the picture is
	 */
	resize(shape: number) {
		this.camera.aspect = shape
	}

	/**
	 * @param power - How much, from 0 to 1
	 */
	shake(power: number) {
		this.power = Math.max(this.power, power)
	}

	/**
	 * @param run - The run
	 */
	private aim({ phase, runner }: Run) {
		const { nextEye, nextLook } = this
		const { lane, x, y } = runner
		const down = runner.isDucking() ? 4 : 0
		const extra = this.isTall() ? 1 : 0
		const middle = lane * laneWidth
		switch (phase) {
			case Phase.over:
				nextEye.set(middle + 6, 48, 132 + extra * 73)
				nextLook.set(middle, 12 - extra * 26, -30)
				break
			case Phase.ready:
				nextEye.set(0, 47, 84 + extra * 20)
				nextLook.set(0, 27 - extra * 21, -90)
				break
			case Phase.running:
				nextEye.set(x * 0.55, 45 + y * 0.25 - down, 82 + extra * 16)
				nextLook.set(x * 0.6, 22 + y * 0.15, -90)
				break
		}
	}

	/**
	 * @param run - The run
	 * @returns How much the camera sees, in degrees. More of it feels faster.
	 */
	private findLens(run: Run) {
		const normal = this.isTall() ? lens.tall : lens.wide
		if (this.isCalm) return normal
		if (run.runner.isDashing()) return normal + lens.dash
		return normal + findRush(run) * lens.rush
	}

	/**
	 * @returns Whether the picture is much taller than wide, like on a phone
	 */
	private isTall() {
		return this.camera.aspect < tallScreen
	}

	/**
	 * Shakes after a hit, and leans into a lane change.
	 *
	 * @param run - The run
	 */
	private sway({ runner: { lane, x } }: Run) {
		const { camera, dice, power } = this
		const push = power * shaking.size
		camera.position.x += dice.between(-push, push)
		camera.position.y += dice.between(-push, push)
		camera.rotateZ((x - lane * laneWidth) * tilt)
	}
}

/**
 * @param dice - The dice
 * @param isCalm - Whether the visitor asked for less motion
 * @returns The camera, where a run begins
 */
export function newFollowCamera(dice: Dice, isCalm: boolean) {
	return new FollowCamera(dice, isCalm)
}
