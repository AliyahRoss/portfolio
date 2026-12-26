// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Color, Matrix4, Vector3, type Quaternion } from "three"
import { createShinyCubes } from "@/features/signalRun/models/shine"
import { mix } from "@/shared/helpers/numbers"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const colors = { end: "#ff5a2e", start: "#ffe07a" }
const gap = 4.6 // How far apart the cubes are.
const length = 26 // In cubes.
const widths = { dash: 5.4, normal: 3.6 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The tail follows the way that the spark took.
export class SparkTail {
	readonly cubes = createShinyCubes(length)

	private readonly past: Vector3[] = [] // Where the spark was. The latest place comes first.

	private readonly matrix = new Matrix4()
	private readonly size = new Vector3()
	private readonly spot = new Vector3()

	constructor() {
		const end = new Color(colors.end)
		for (let i = 0; i < length; i++) this.cubes.setColorAt(i, new Color(colors.start).lerp(end, i / length))
	}

	/**
	 * @param head - Where the spark is
	 * @param turn - How the cubes are turned
	 * @param isDashing - Whether the spark is dashing
	 * @param now - The time, in seconds
	 */
	draw(head: Vector3, turn: Quaternion, isDashing: boolean, now: number) {
		const { cubes, matrix, past, size, spot } = this
		const widest = isDashing ? widths.dash : widths.normal
		past.unshift(head.clone())
		past.length = Math.min(past.length, length + 1)
		for (let i = 0; i < length; i++) {
			const { x, y } = past[Math.min(past.length - 1, i + 1)]
			size.setScalar(mix(widest, 0, i / length))
			spot.set(x + Math.sin(now * 14 - i * 0.7) * i * 0.1, y - 1, 6 + i * gap)
			cubes.setMatrixAt(i, matrix.compose(spot, turn, size))
		}
		cubes.instanceMatrix.needsUpdate = true
	}
}

/**
 * @returns The tail
 */
export function newSparkTail() {
	return new SparkTail()
}
