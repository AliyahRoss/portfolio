// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { laneWidth } from "@/features/signalRun/road/places"
import { catchUp, limit, mix } from "@/shared/helpers/numbers"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// What a hit did to the spark.
export enum Hit {
	heart = "heart", // It lost a heart.
	nothing = "nothing", // It was safe.
	shield = "shield" // The shield took it.
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const bitsForDash = 16
export const mostHearts = 3
export const mostMagnet = 8 // How long a magnet works, in seconds.

export const centerHeight = 5 // How high the middle of the spark is above its lowest point.
const heights = { ducking: 6, standing: 15 }
const lowest = 3 // Below this height, the spark is close enough to the ground to duck.

// How long things last, in seconds.
const durations = { dash: 1.15, duck: 0.62, safe: 1.7, saved: 1.2 }
const jumpPatience = 0.14 // A jump that's asked for this long before landing still counts.

const dropSpeed = -340 // How fast the spark comes down when it ducks in the air.
const jump = { pull: 640, speed: 172 } // In units per second.
const lanePace = 19 // How quickly it moves over to its lane.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The spark: where it is, what it's doing and what it carries.
export class Runner {
	climb = 0 // How fast it goes up. Negative on the way down.
	lane = 0
	x = 0
	y = 0 // How high its lowest point is.

	charge = 0 // How many bits are saved up for the next dash.
	hearts = mostHearts
	isShielded = false
	yarn = 0

	// What's left of everything that ends by itself, in seconds.
	dashLeft = 0
	duckLeft = 0
	jumpLeft = 0
	magnetLeft = 0
	safeLeft = 0

	sinceMove = Infinity // How long ago it changed lanes, in seconds.

	/**
	 * @returns Whether there were enough bits for it
	 */
	dash() {
		if (this.charge < bitsForDash) return false
		this.charge = 0
		this.dashLeft = durations.dash
		return true
	}

	duck() {
		if (this.y > 1) this.climb = dropSpeed
		this.duckLeft = durations.duck
		this.jumpLeft = 0
	}

	/**
	 * @returns How high its highest point is
	 */
	getTop() {
		const height = this.isDucking() ? heights.ducking : heights.standing
		return this.y + height
	}

	heal() {
		this.hearts = Math.min(mostHearts, this.hearts + 1)
	}

	/**
	 * @returns Whether it goes right through everything
	 */
	isDashing() {
		return this.dashLeft > 0
	}

	/**
	 * @returns Whether it's flat on the ground
	 */
	isDucking() {
		return this.duckLeft > 0 && this.y < lowest
	}

	/**
	 * @returns Whether nothing can hurt it right now
	 */
	isSafe() {
		return this.isDashing() || this.safeLeft > 0
	}

	jump() {
		this.jumpLeft = jumpPatience
	}

	/**
	 * @param way - -1 is left, and 1 right
	 * @returns Whether there was a lane to go to
	 */
	move(way: number) {
		const lane = limit(this.lane + way, -1, 1)
		if (lane === this.lane) return false
		this.lane = lane
		this.sinceMove = 0
		return true
	}

	/**
	 * @returns Whether it had any
	 */
	rollYarn() {
		if (!this.yarn) return false
		this.yarn--
		return true
	}

	/**
	 * @param passed - The time since the last step, in seconds
	 * @returns Whether it just left the ground, and whether it just landed
	 */
	step(passed: number) {
		this.countDown(passed)
		this.x = mix(this.x, this.lane * laneWidth, catchUp(lanePace, passed))
		const hasJumped = this.jumpLeft > 0 && this.y <= 0
		if (hasJumped) this.leaveGround()
		return { hasJumped, hasLanded: this.fall(passed) }
	}

	/**
	 * @returns Whether that was the last one it needed for a dash
	 */
	takeBit() {
		this.charge++
		return this.charge === bitsForDash
	}

	/**
	 * @returns What the hit did
	 */
	takeHit() {
		if (this.isSafe()) return Hit.nothing
		if (this.isShielded) {
			this.isShielded = false
			this.safeLeft = durations.saved
			return Hit.shield
		}
		this.hearts--
		this.safeLeft = durations.safe
		return Hit.heart
	}

	takeMagnet() {
		this.magnetLeft = mostMagnet
	}

	takeShield() {
		this.isShielded = true
	}

	takeYarn() {
		this.yarn++
	}

	/**
	 * @param passed - The time since the last step, in seconds
	 */
	private countDown(passed: number) {
		const _shorten = (left: number) => Math.max(0, left - passed)
		this.dashLeft = _shorten(this.dashLeft)
		this.duckLeft = _shorten(this.duckLeft)
		this.jumpLeft = _shorten(this.jumpLeft)
		this.magnetLeft = _shorten(this.magnetLeft)
		this.safeLeft = _shorten(this.safeLeft)
		this.sinceMove += passed
	}

	/**
	 * @param passed - The time since the last step, in seconds
	 * @returns Whether it landed
	 */
	private fall(passed: number) {
		if (this.y <= 0) return false
		this.climb -= jump.pull * passed
		this.y += this.climb * passed
		if (this.y > 0) return false
		this.climb = 0
		this.y = 0
		if (this.duckLeft > 0) this.duckLeft = durations.duck
		return true
	}

	private leaveGround() {
		this.climb = jump.speed
		this.duckLeft = 0
		this.jumpLeft = 0
		this.y = 0.01
	}
}

/**
 * @returns The spark, at the start of a run
 */
export function newRunner() {
	return new Runner()
}
