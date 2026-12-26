// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry, Color, InstancedMesh, MeshBasicMaterial, Object3D } from "three"
import { tiny } from "@/features/catStudio/props/catProps"
import { scatter } from "@/shared/models/voxels"
import { floor } from "./seat"
import { fireColors } from "./seatColors"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const flameCount = 34
const ring = { x: 25, z: 29 } // How wide and how deep the ring around the seat is.

const sparkColor = 1 // The sparks have the second color of the fire.
const sparkCount = 16

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// A ring of fire. It's low in front, so it doesn't hide anything.
export class Fire {
	readonly mesh: InstancedMesh
	private readonly piece = new Object3D()

	constructor() {
		const flamePieces = flameCount * fireColors.length
		const count = flamePieces + sparkCount
		this.mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial(), count)
		this.mesh.frustumCulled = false
		for (let index = 0; index < count; index++) {
			const color = index < flamePieces ? index % fireColors.length : sparkColor
			this.mesh.setColorAt(index, new Color(fireColors[color]))
		}
		this.burn(0)
	}

	/**
	 * @param time - The time, in seconds
	 */
	burn(time: number) {
		for (let flame = 0; flame < flameCount; flame++) this.drawFlame(flame, time)
		for (let spark = 0; spark < sparkCount; spark++) this.drawSpark(spark, time)
		this.mesh.instanceMatrix.needsUpdate = true
	}

	/**
	 * @param flame - Which one
	 * @param time - The time, in seconds
	 */
	private drawFlame(flame: number, time: number) {
		const { back, x, z } = findPlace(flame / flameCount)
		const chance = scatter(flame, 3, 7)
		const flicker = Math.sin(time * (7 + chance * 5) + flame * 2.4) * 0.16
			+ Math.sin(time * 3.1 + flame * 1.3) * 0.12
		const layers = fireColors.length
		const height = (7 + back * 22) * (0.7 + chance * 0.5) * (1 + flicker) / layers
		for (let layer = 0; layer < layers; layer++) {
			const share = layer / layers
			const lean = Math.sin(time * 5 + flame * 1.9 - share * 3) * share * 1.8
			const width = (4.6 + back) * (1 - share * 0.78)
			this.piece.position.set(x + lean, floor + height * (layer + 0.5), z)
			this.piece.scale.set(width, height, width)
			this.placePiece(flame * layers + layer)
		}
	}

	/**
	 * @param spark - Which one
	 * @param time - The time, in seconds
	 */
	private drawSpark(spark: number, time: number) {
		const { back, x, z } = findPlace(scatter(spark, 1, 5))
		const share = (time * 0.4 + scatter(spark, 9, 2)) % 1
		this.piece.position.set(x + Math.sin(time * 2 + spark) * 2, floor + 6 + share * (14 + back * 40), z)
		this.piece.scale.setScalar(Math.max(tiny, (1 - share) * 1.1))
		this.placePiece(flameCount * fireColors.length + spark)
	}

	/**
	 * @param index - The number of the piece in the mesh
	 */
	private placePiece(index: number) {
		this.piece.updateMatrix()
		this.mesh.setMatrixAt(index, this.piece.matrix)
	}
}

/**
 * @returns The fire
 */
export function newFire() {
	return new Fire()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param share - How far around the ring, from 0 to 1
 * @returns The place, and how far back it is, from 0 to 1
 */
function findPlace(share: number) {
	const angle = share * Math.PI * 2
	return { back: (1 - Math.cos(angle)) / 2, x: Math.sin(angle) * ring.x, z: Math.cos(angle) * ring.z }
}
