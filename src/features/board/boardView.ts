// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import {
	Color,
	DirectionalLight,
	HemisphereLight,
	InstancedMesh,
	Mesh,
	MeshLambertMaterial,
	PCFShadowMap,
	PerspectiveCamera,
	Raycaster,
	Scene,
	Vector2,
	WebGLRenderer,
	type BufferGeometry,
	type Material,
	type Object3D
} from "three"
import { createBlueBoard } from "./blueBoard"
import { boardColors } from "./boardColors"
import type { PushButton } from "./pushButton"
import { createRedBoard } from "./redBoard"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type BoardView = ReturnType<typeof createBoardView>

/** Which way the board is turned, in radians. */
export type Turn = { pitch: number, yaw: number }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates the 3D scene: both boards, the lights and the camera.
 *
 * @param canvas - Where to draw. This fails if the browser can't show 3D.
 * @returns What's needed to draw the board and to find its parts
 */
export function createBoardView(canvas: HTMLCanvasElement) {
	const renderer = new WebGLRenderer({ alpha: true, antialias: true, canvas })
	renderer.shadowMap.enabled = true
	renderer.shadowMap.type = PCFShadowMap

	const blueBoard = createBlueBoard()
	const redBoard = createRedBoard()
	const camera = new PerspectiveCamera(26, 1, 1, 1500)
	const highlight = new Color(boardColors.outline)
	const ray = new Raycaster()
	const scene = new Scene()
	scene.add(new HemisphereLight("#ffffff", "#8a7a80", 2.26), createSun(), blueBoard.group, redBoard.group)

	const meshes: Mesh<BufferGeometry, Material>[] = []
	scene.traverse((item) => {
		if (item instanceof Mesh) meshes.push(item)
	})

	return {
		blueButtons: blueBoard.pushButtons,
		dispose: () => {
			for (const mesh of meshes) {
				mesh.geometry.dispose()
				mesh.material.dispose()
				if (mesh instanceof InstancedMesh) mesh.dispose()
			}
			renderer.dispose()
		},
		draw: ({ pitch, yaw }: Turn) => {
			const { clientHeight, clientWidth } = canvas
			if (!clientHeight || !clientWidth) return
			renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
			renderer.setSize(clientWidth, clientHeight, false)
			camera.aspect = clientWidth / clientHeight
			camera.updateProjectionMatrix()
			// Far enough away for the whole board to fit, whichever way it's turned
			const reach = Math.max(101, 138 / camera.aspect)
			const distance = reach / (2 * Math.tan(camera.fov * Math.PI / 360))
			const across = Math.cos(pitch) * distance
			camera.position.set(Math.sin(yaw) * across, Math.sin(pitch) * distance, Math.cos(yaw) * across - 4)
			camera.lookAt(0, -2, -2)
			renderer.render(scene, camera)
		},
		// Finds the part of the board at a place on the screen
		find: (clientX: number, clientY: number): Object3D | undefined => {
			const { height, left, top, width } = canvas.getBoundingClientRect()
			const place = new Vector2((clientX - left) / width * 2 - 1, 1 - (clientY - top) / height * 2)
			ray.setFromCamera(place, camera)
			const hits = ray.intersectObjects(meshes, false)
			return hits[0] && hits[0].object
		},
		// Makes every mesh of one part a little brighter
		highlight: (part: string) => {
			for (const { material, name } of meshes) {
				const strength = name === part ? 0.22 : 0
				const isBulb = blueBoard.lights.find((light) => light.material === material)
				if (isBulb || !(material instanceof MeshLambertMaterial)) continue
				material.emissive.copy(highlight).multiplyScalar(strength)
			}
		},
		redSwitches: redBoard.switches,
		setLights: (lights: readonly boolean[]) => {
			for (const [index, { glow, lamp, material }] of blueBoard.lights.entries()) {
				const strength = lights[index] ? 1 : 0
				lamp.intensity = 72 * strength
				material.emissive.copy(glow).multiplyScalar(0.85 * strength)
			}
		}
	}
}

/**
 * Finds which button a mesh belongs to.
 *
 * @param buttons - The buttons to look through
 * @param mesh - The mesh
 * @returns The button, if it's part of one
 */
export function findButton(buttons: readonly PushButton[], mesh: Object3D) {
	return buttons.find(({ group }) => group === mesh.parent)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates the main light, which also makes the shadows.
 *
 * @returns The light
 */
function createSun() {
	const sun = new DirectionalLight("#fff4ea", 2.5)
	sun.castShadow = true
	sun.position.set(-70, 120, 60)
	sun.shadow.bias = -0.0006
	sun.shadow.mapSize.set(2048, 2048)
	sun.shadow.normalBias = 0.3
	Object.assign(sun.shadow.camera, { bottom: -80, far: 320, left: -80, right: 80, top: 80 })
	return sun
}
