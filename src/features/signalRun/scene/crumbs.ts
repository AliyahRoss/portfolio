// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Color, Matrix4, Vector3 } from "three"
import { createShinyCubes } from "@/features/signalRun/models/shine"
import type { Dice } from "@/shared/helpers/dice"
import { limit } from "@/shared/helpers/numbers"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const count = 130
const fall = 160 // How quickly crumbs fall, in units per second, per second.
const wind = 0.35 // How much of the speed of the road they get.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Small cubes that fly around when something happens.
export class Crumbs {
	readonly cubes = createShinyCubes(count)

	private readonly crumbs = Array.from({ length: count }, createCrumb)
	private next = 0 // The oldest one flies next.

	private readonly matrix = new Matrix4()
	private readonly paint = new Color()

	constructor(
		private readonly dice: Dice
	) {}

	/**
	 * @param spot - Where they come from
	 * @param burst - What they look like
	 */
	burst(spot: Vector3, burst: Burst) {
		const { cubes } = this
		for (let i = 0; i < burst.count; i++) this.throwOne(spot, burst)
		if (cubes.instanceColor) cubes.instanceColor.needsUpdate = true
	}

	/**
	 * @param passed - The time since the last picture, in seconds
	 * @param pace - How fast the road moves
	 */
	draw(passed: number, pace: number) {
		const { crumbs, cubes, matrix } = this
		for (let i = 0; i < count; i++) {
			const crumb = crumbs[i]
			crumb.left -= passed
			crumb.speed.y -= fall * passed
			crumb.spot.addScaledVector(crumb.speed, passed)
			crumb.spot.z += pace * wind * passed
			const size = limit(crumb.left * 3, 0, 1) * crumb.size
			cubes.setMatrixAt(i, matrix.makeScale(size, size, size).setPosition(crumb.spot))
		}
		cubes.instanceMatrix.needsUpdate = true
	}

	/**
	 * @param spot - Where it comes from
	 * @param burst - What it looks like
	 */
	private throwOne(spot: Vector3, { color, power }: Burst) {
		const { crumbs, cubes, dice, next, paint } = this
		const crumb = crumbs[next]
		crumb.left = dice.between(0.35, 0.8)
		crumb.size = dice.between(1, 2.8)
		crumb.speed.set(dice.between(-1, 1), dice.between(0.1, 1.4), dice.between(-0.6, 1.2)).multiplyScalar(power)
		crumb.spot.copy(spot)
		cubes.setColorAt(next, paint.set(color))
		this.next = (next + 1) % count
	}
}

/**
 * @param dice - The dice
 * @returns The crumbs, before any of them fly
 */
export function newCrumbs(dice: Dice) {
	return new Crumbs(dice)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type Burst = {
	color: string
	count: number
	power: number // How fast they fly.
}

type Crumb = {
	left: number // How much longer it's there, in seconds.
	size: number
	speed: Vector3
	spot: Vector3
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns A crumb that isn't flying yet
 */
function createCrumb(): Crumb {
	return { left: 0, size: 1, speed: new Vector3(), spot: new Vector3() }
}
