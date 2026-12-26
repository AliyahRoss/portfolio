// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import {
	Box3,
	BoxGeometry,
	Group,
	MathUtils,
	Mesh,
	MeshBasicMaterial,
	TorusGeometry,
	Vector3,
	type Object3D
} from "three"
import { boardColors } from "./boardColors"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** How high a spark flies over the board. */
const arc = 9

/** The most parts that one button changes, and the reset switch. */
const mostParts = 4

/** When the rings around the parts have their final size, compared to the time the sparks travel. */
const settled = 1.35

/** How long the parts that changed stay marked, in milliseconds. */
const showTime = 2600

/** How long a spark takes from the button to the last part, in milliseconds. */
const travelTime = 1400

/** How long the whole effect takes. */
export const effectTime = travelTime + showTime

/** The moment when nothing moves anymore, for visitors who asked for less motion. */
export const settledTime = travelTime * settled

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** Shows what a button changes: a spark goes to the processor, and from there to every part that changes. */
export type Effect = {
	/** How long ago the button was pressed, in milliseconds. */
	elapsed: number
	from: Object3D
	/** The parts that change. */
	parts: readonly Object3D[]
	processor: Object3D
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates the sparks, and the rings that mark what changed.
 *
 * @returns What's needed to draw and remove them
 */
export function createSparks() {
	const group = new Group()
	const material = new MeshBasicMaterial({ color: boardColors.spark, depthTest: false, transparent: true })
	const cube = new BoxGeometry(2.6, 2.6, 2.6)
	const circle = new TorusGeometry(1, 0.09, 8, 48)
	circle.rotateX(Math.PI / 2)
	const markers = Array.from({ length: mostParts }, () => {
		const ring = new Mesh(circle, material)
		const spark = new Mesh(cube, material)
		// On top of everything, so no part of the board hides them
		ring.renderOrder = 1
		spark.renderOrder = 1
		group.add(ring, spark)
		return { ring, spark }
	})

	return {
		dispose: () => {
			circle.dispose()
			cube.dispose()
			material.dispose()
		},
		draw: (effect: Effect | null) => {
			group.visible = effect !== null
			if (!effect) return
			const { elapsed, from, parts, processor } = effect
			const share = elapsed / travelTime
			const middle = measurePart(processor).center
			for (const [index, { ring, spark }] of markers.entries()) {
				const part = parts[index]
				ring.visible = part !== undefined && share >= 1
				spark.visible = part !== undefined && share < 1
				if (!part) continue
				const { center, radius } = measurePart(part)
				const size = radius * (1 + 0.8 * (1 - MathUtils.smoothstep(share, 1, settled)))
				ring.position.copy(center)
				ring.scale.setScalar(size)
				if (share < 0.5) fly(spark, measurePart(from).center, middle, share * 2)
				else fly(spark, middle, center, share * 2 - 1)
			}
		},
		group
	}
}

/**
 * Checks whether the sparks have reached the parts, which is when the parts change.
 *
 * @param elapsed - How long ago the button was pressed, in milliseconds
 * @returns Whether they're there
 */
export function hasArrived(elapsed: number) {
	return elapsed >= travelTime
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Puts a spark somewhere on its way, in an arc over the board.
 *
 * @param spark - The spark
 * @param from - Where it starts
 * @param to - Where it goes
 * @param share - How much of the way is done, from 0 to 1
 */
function fly(spark: Object3D, from: Vector3, to: Vector3, share: number) {
	spark.position.lerpVectors(from, to, share)
	if (from.distanceTo(to) > 1) spark.position.y += Math.sin(share * Math.PI) * arc
}

/**
 * Finds the middle of a part, and how large a ring around it has to be.
 *
 * @param part - The part
 * @returns The middle and the radius
 */
function measurePart(part: Object3D) {
	const box = new Box3().setFromObject(part)
	const size = box.getSize(new Vector3())
	return { center: box.getCenter(new Vector3()), radius: Math.max(size.x, size.z) * 0.6 + 1.6 }
}
