// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import {
	Box3,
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
	Vector3,
	WebGLRenderer,
	type BufferGeometry,
	type Material,
	type Object3D
} from "three"
import { createBlueBoard } from "./blueBoard"
import { aimCamera, fitDistance, middle, type Look } from "./boardCamera"
import { boardColors } from "./boardColors"
import type { PushButton } from "./pushButton"
import { createRedBoard } from "./redBoard"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type BoardView = ReturnType<typeof createBoardView>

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
	const center = new Vector3(...middle)
	const highlight = new Color(boardColors.outline)
	const ray = new Raycaster()
	const scene = new Scene()
	scene.add(new HemisphereLight("#ffffff", "#8a7a80", 2.26), createSun(), createGlow(), blueBoard.group, redBoard.group)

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
		draw: (look: Look) => {
			const { clientHeight, clientWidth } = canvas
			if (!clientHeight || !clientWidth) return
			renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
			renderer.setSize(clientWidth, clientHeight, false)
			camera.aspect = clientWidth / clientHeight
			// Draws only the part of the zoomed picture that shows, so it stays sharp
			const { x, y, zoom } = look
			const [height, width] = [clientHeight, clientWidth]
			camera.setViewOffset(width * zoom, height * zoom, width * x, height * y, width, height)
			const { from, up } = aimCamera(look)
			const distance = fitDistance(look, camera.aspect, Math.tan(camera.fov * Math.PI / 360) * 0.96)
			camera.position.set(...from).multiplyScalar(distance).add(center)
			camera.up.set(...up)
			camera.lookAt(center)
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
		// Finds where a part is on the canvas, from 0 to 1 across and down
		locate: (part: Object3D | string) => {
			const found = typeof part === "string" ? meshes.find(({ name }) => name === part) : part
			return measureSpot(found || scene, camera)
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
 * Creates a soft light from below, for the back of the board.
 *
 * @returns The light
 */
function createGlow() {
	const glow = new DirectionalLight("#dfeaff", 1.6)
	glow.position.set(30, -120, 40)
	return glow
}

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

/**
 * Finds where the middle of something is on the canvas.
 *
 * @param item - The mesh, or whatever it is
 * @param camera - The camera
 * @returns The place, from 0 to 1 across and down
 */
function measureSpot(item: Object3D, camera: PerspectiveCamera) {
	const { x, y } = new Box3().setFromObject(item).getCenter(new Vector3()).project(camera)
	return { x: (x + 1) / 2, y: (1 - y) / 2 }
}
