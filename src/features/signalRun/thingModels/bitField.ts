// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group, InstancedMesh, Matrix4, MeshStandardMaterial } from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { newShapes } from "@/features/signalRun/models/shapes"
import { Surface } from "@/features/signalRun/models/surfaces"
import type { Bit } from "@/features/signalRun/things/bit"
import type { Spot } from "@/shared/models/voxels"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const cube = 2.1 // The size of the cubes that a digit is made of.
const digits = ["111101101101111", "010110010010111"] as const // Three cubes wide and five tall, from the top left.
const digitWidth = 3
const mostBits = 90 // Of each digit, on the whole road.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// All the zeros and ones on the road. They're drawn in one go, because there are so many.
export class BitField {
	readonly group = new Group()

	private readonly meshes = digits.map(createDigits)
	private readonly place = new Matrix4()

	constructor() {
		this.group.add(...this.meshes)
	}

	/**
	 * @param bits - The bits on the road
	 * @param far - How far the spark has run
	 * @param now - The time, in seconds
	 */
	draw(bits: readonly Bit[], far: number, now: number) {
		const { meshes } = this
		for (let i = 0, len = meshes.length; i < len; i++) meshes[i].count = 0
		for (let i = 0, len = bits.length; i < len; i++) this.drawBit(bits[i], far, now)
	}

	/**
	 * @param bit - The bit
	 * @param far - How far the spark has run
	 * @param now - The time, in seconds
	 */
	private drawBit({ at, value, x, y }: Bit, far: number, now: number) {
		const { meshes, place } = this
		const mesh = meshes[value]
		if (mesh.count >= mostBits) return
		place.makeRotationY(Math.sin(now * 3 + at * 0.02) * 0.6).setPosition(x, y, far - at)
		mesh.setMatrixAt(mesh.count, place)
		mesh.instanceMatrix.needsUpdate = true
		mesh.count++
	}
}

/**
 * @returns The bits, with none on the road yet
 */
export function newBitField() {
	return new BitField()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param digit - The cubes of the digit
 * @returns Room for many of them
 */
function createDigits(digit: string) {
	const shapes = newShapes()
	for (let i = 0, len = digit.length; i < len; i++) {
		const spot: Spot = [(i % digitWidth - 1) * cube, (1.5 - Math.floor(i / digitWidth)) * cube, 0]
		if (digit[i] === "1") shapes.box([cube, cube, 3], spot, "#ffc928", { round: 0.35 })
	}
	const surface = new MeshStandardMaterial({
		color: "#ffb400",
		emissive: "#ff8a00",
		emissiveIntensity: 0.55,
		roughness: 0.35
	})
	const mesh = new InstancedMesh(mergeGeometries(shapes.listFor(Surface.plastic)), surface, mostBits)
	mesh.castShadow = true
	mesh.frustumCulled = false
	return mesh
}
