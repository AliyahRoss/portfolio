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
import { boardColors } from "@/features/board/parts/boardColors"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const arc = 9 // How high a spark flies over the board.
const mostParts = 4 // The most parts that one button changes, and the reset switch.
const sparkSize = 2.6

// The ring around a part: how much larger than the part it is, and how much larger it is when it appears.
const ringRoom = { fixed: 1.6, growth: 0.8, share: 0.6 }
// The circle that every ring is made of.
const ringShape = { corners: 48, radius: 1, thickness: 0.09, thicknessCorners: 8 }

const settled = 1.35 // When the rings around the parts have their final size, compared to the time the sparks travel.
const showTime = 2600 // How long the parts that changed stay marked, in milliseconds.
const travelTime = 1400 // How long a spark takes from the button to the last part, in milliseconds.
export const effectTime = travelTime + showTime // How long the whole effect takes.
// The moment when nothing moves anymore, for visitors who asked for less motion.
export const settledTime = travelTime * settled

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Shows what a button changes: a spark goes to the processor, and from there to every part that changes.
export class Effect {
	constructor(
		readonly from: Object3D,
		readonly processor: Object3D,
		readonly parts: readonly Object3D[], // The parts that change.
		readonly elapsed: number // How long ago the button was pressed, in milliseconds.
	) {}
}

/**
 * @param from - The button
 * @param processor - The processor, where every spark passes through
 * @param parts - The parts that change
 * @param elapsed - How long ago the button was pressed, in milliseconds
 * @returns The effect
 */
export function newEffect(from: Object3D, processor: Object3D, parts: readonly Object3D[], elapsed: number) {
	return new Effect(from, processor, parts, elapsed)
}

// A spark for one part, and the ring that marks the part after the spark arrives.
class Marker {
	readonly ring: Mesh
	readonly spark: Mesh

	constructor(circle: TorusGeometry, cube: BoxGeometry, material: MeshBasicMaterial) {
		this.ring = new Mesh(circle, material)
		this.spark = new Mesh(cube, material)
		this.ring.renderOrder = 1 // On top of everything, so no part of the board hides them
		this.spark.renderOrder = 1
	}

	/**
	 * @param part - The part it belongs to, if there is one
	 * @param effect - What the button changes
	 */
	draw(part: Object3D | undefined, { elapsed, from, processor }: Effect) {
		const share = elapsed / travelTime
		this.ring.visible = part !== undefined && share >= 1
		this.spark.visible = part !== undefined && share < 1
		if (!part) return
		const center = findCenter(part)
		const middle = findCenter(processor)
		const growth = ringRoom.growth * (1 - MathUtils.smoothstep(share, 1, settled))
		this.ring.position.copy(center)
		this.ring.scale.setScalar(findRadius(part) * (1 + growth))
		if (share < 0.5) fly(this.spark, findCenter(from), middle, share * 2)
		else fly(this.spark, middle, center, share * 2 - 1)
	}
}

/**
 * @param circle - The shape of its ring
 * @param cube - The shape of its spark
 * @param material - What both are made of
 * @returns The marker
 */
function newMarker(circle: TorusGeometry, cube: BoxGeometry, material: MeshBasicMaterial) {
	return new Marker(circle, cube, material)
}

// The sparks, and the rings that mark what changed.
export class Sparks {
	readonly group = new Group()
	private readonly circle = new TorusGeometry(
		ringShape.radius,
		ringShape.thickness,
		ringShape.thicknessCorners,
		ringShape.corners
	)
	private readonly cube = new BoxGeometry(sparkSize, sparkSize, sparkSize)
	private readonly markers: readonly Marker[]
	private readonly material = new MeshBasicMaterial({ color: boardColors.spark, depthTest: false, transparent: true })

	constructor() {
		this.circle.rotateX(Math.PI / 2)
		this.markers = Array.from({ length: mostParts }, () => newMarker(this.circle, this.cube, this.material))
		for (let i = 0, len = this.markers.length; i < len; i++) {
			const { ring, spark } = this.markers[i]
			this.group.add(ring, spark)
		}
	}


	dispose() {
		this.circle.dispose()
		this.cube.dispose()
		this.material.dispose()
	}

	/**
	 * @param effect - What to show, or null for nothing
	 */
	draw(effect: Effect | null) {
		this.group.visible = effect !== null
		if (!effect) return
		for (let i = 0, len = this.markers.length; i < len; i++) this.markers[i].draw(effect.parts[i], effect)
	}
}

/**
 * @returns The sparks, which can't be seen yet
 */
export function newSparks() {
	return new Sparks()
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param elapsed - How long ago the button was pressed, in milliseconds
 * @returns Whether the sparks have reached the parts, which is when the parts change
 */
export function hasArrived(elapsed: number) {
	return elapsed >= travelTime
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param part - The part
 * @returns Its middle
 */
function findCenter(part: Object3D) {
	return new Box3().setFromObject(part).getCenter(new Vector3())
}

/**
 * @param part - The part
 * @returns How large a ring around it has to be
 */
function findRadius(part: Object3D) {
	const size = new Box3().setFromObject(part).getSize(new Vector3())
	return Math.max(size.x, size.z) * ringRoom.share + ringRoom.fixed
}

/**
 * @param spark - The spark
 * @param from - Where it starts
 * @param to - Where it goes
 * @param share - How much of the way is done, from 0 to 1
 */
function fly(spark: Object3D, from: Vector3, to: Vector3, share: number) {
	spark.position.lerpVectors(from, to, share)
	if (from.distanceTo(to) > 1) spark.position.y += Math.sin(share * Math.PI) * arc
}
