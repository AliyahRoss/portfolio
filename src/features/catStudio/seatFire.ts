// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { BoxGeometry, Color, InstancedMesh, MeshBasicMaterial, Object3D } from "three"
import { scatter } from "@/shared/voxels"
import { fireColors } from "./seatColors"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const flameCount = 34
const sparkCount = 16

/** Where the floor is, below the top of the seat. */
const floor = -24

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates a ring of fire. It's low in front, so it doesn't hide anything.
 *
 * @returns The fire, and a function that moves it
 */
export function createFire() {
	const layers = fireColors.length
	const count = flameCount * layers + sparkCount
	const fire = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial(), count)
	const piece = new Object3D()
	fire.frustumCulled = false
	for (let index = 0; index < count; index++) {
		const layer = index < flameCount * layers ? index % layers : 1
		fire.setColorAt(index, new Color(fireColors[layer]))
	}

	const _burn = (time: number) => {
		for (let flame = 0; flame < flameCount; flame++) {
			const { back, x, z } = findPlace(flame / flameCount)
			const chance = scatter(flame, 3, 7)
			const flicker = Math.sin(time * (7 + chance * 5) + flame * 2.4) * 0.16
				+ Math.sin(time * 3.1 + flame * 1.3) * 0.12
			const tall = (7 + back * 22) * (0.7 + chance * 0.5) * (1 + flicker)
			let bottom = floor
			for (let layer = 0; layer < layers; layer++) {
				const share = layer / layers
				const height = tall / layers
				const lean = Math.sin(time * 5 + flame * 1.9 - share * 3) * share * 1.8
				const width = (4.6 + back) * (1 - share * 0.78)
				piece.position.set(x + lean, bottom + height / 2, z)
				piece.scale.set(width, height, width)
				piece.updateMatrix()
				fire.setMatrixAt(flame * layers + layer, piece.matrix)
				bottom += height
			}
		}
		for (let spark = 0; spark < sparkCount; spark++) {
			const { back, x, z } = findPlace(scatter(spark, 1, 5))
			const share = (time * 0.4 + scatter(spark, 9, 2)) % 1
			piece.position.set(x + Math.sin(time * 2 + spark) * 2, floor + 6 + share * (14 + back * 40), z)
			piece.scale.setScalar(Math.max(0.001, (1 - share) * 1.1))
			piece.updateMatrix()
			fire.setMatrixAt(flameCount * layers + spark, piece.matrix)
		}
		fire.instanceMatrix.needsUpdate = true
	}
	_burn(0)
	return { burn: _burn, fire }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds a place on the ring around the seat.
 *
 * @param share - How far around, from 0 to 1
 * @returns The place, and how far back it is, from 0 to 1
 */
function findPlace(share: number) {
	const angle = share * Math.PI * 2
	return { back: (1 - Math.cos(angle)) / 2, x: Math.sin(angle) * 25, z: Math.cos(angle) * 29 }
}
