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
import { newBlueBoard } from "@/features/board/parts/blueBoard"
import { boardColors } from "@/features/board/parts/boardColors"
import { Part } from "@/features/board/parts/boardParts"
import type { Light } from "@/features/board/parts/light"
import type { PushButton } from "@/features/board/parts/pushButton"
import { newRedBoard } from "@/features/board/parts/redBoard"
import type { Lights } from "@/features/board/program/boardProgram"
import { aimCamera, fitDistance, middle, type Look } from "./boardCamera"
import { newSparks, type Effect } from "./spark"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const filled = 0.96 // How much of the picture the board fills.
// The angle of the camera, and the closest and the furthest thing it sees.
const lens = { angle: 26, far: 1500, near: 1 }
const mostPixels = 2 // Sharper pictures than this cost a lot and look the same.

const dimmed = 0.35 // How much light is left on the board while a button's effect shows.
const highlighted = 0.22 // How much brighter the part is that the visitor picked.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The 3D scene: both boards, the lights and the camera.
export class BoardView {
	readonly blueButtons: readonly PushButton[]
	readonly processor: Object3D
	readonly resetSwitch: PushButton

	private readonly camera = new PerspectiveCamera(lens.angle, 1, lens.near, lens.far)
	private readonly canvas: HTMLCanvasElement
	private readonly center = new Vector3(...middle)
	private readonly ray = new Raycaster()
	private readonly renderer: WebGLRenderer
	private readonly scene = new Scene()

	private readonly bulbs: readonly Light[]
	private readonly highlightColor = new Color(boardColors.outline)
	// The lights of the room, and how bright each one is.
	private readonly lamps = [createSky(), createSun(), createGlow()].map((lamp) => ({ full: lamp.intensity, lamp }))
	private readonly meshes: Mesh<BufferGeometry, Material>[] = []
	private readonly sparks = newSparks()

	constructor(canvas: HTMLCanvasElement) {
		this.canvas = canvas
		this.renderer = new WebGLRenderer({ alpha: true, antialias: true, canvas })
		this.renderer.shadowMap.enabled = true
		this.renderer.shadowMap.type = PCFShadowMap
		const blueBoard = newBlueBoard()
		const redBoard = newRedBoard()
		this.blueButtons = blueBoard.pushButtons
		this.bulbs = [redBoard.blueLight, ...blueBoard.lights]
		this.resetSwitch = redBoard.resetSwitch
		this.scene.add(...this.lamps.map(({ lamp }) => lamp), blueBoard.group, redBoard.group)
		this.scene.traverse((item) => {
			if (item instanceof Mesh) this.meshes.push(item)
		})
		this.scene.add(this.sparks.group) // Added after the search for parts, because nobody can click on them
		this.sparks.draw(null)
		this.processor = this.findPart(Part.processor) || this.scene
	}


	dispose() {
		for (let i = 0, len = this.meshes.length; i < len; i++) {
			const mesh = this.meshes[i]
			mesh.geometry.dispose()
			mesh.material.dispose()
			if (mesh instanceof InstancedMesh) mesh.dispose()
		}
		this.sparks.dispose()
		this.renderer.dispose()
	}

	/**
	 * @param look - How the visitor is looking at the board
	 */
	draw(look: Look) {
		const { camera, center, renderer } = this
		const { clientHeight: height, clientWidth: width } = this.canvas
		if (!height || !width) return
		renderer.setPixelRatio(Math.min(devicePixelRatio, mostPixels))
		renderer.setSize(width, height, false)
		// Draws only the part of the zoomed picture that shows, so it stays sharp
		const { x, y, zoom } = look
		camera.aspect = width / height
		camera.setViewOffset(width * zoom, height * zoom, width * x, height * y, width, height)
		const { from, up } = aimCamera(look)
		const distance = fitDistance(look, camera.aspect, Math.tan(camera.fov * Math.PI / 360) * filled)
		camera.position.set(...from).multiplyScalar(distance).add(center)
		camera.up.set(...up)
		camera.lookAt(center)
		renderer.render(this.scene, camera)
	}

	/**
	 * @param clientX - How far across the screen
	 * @param clientY - How far down the screen
	 * @returns The part of the board there, if there is one
	 */
	find(clientX: number, clientY: number): Object3D | undefined {
		const { height, left, top, width } = this.canvas.getBoundingClientRect()
		const place = new Vector2((clientX - left) / width * 2 - 1, 1 - (clientY - top) / height * 2)
		this.ray.setFromCamera(place, this.camera)
		const [hit] = this.ray.intersectObjects(this.meshes, false)
		return hit && hit.object
	}

	/**
	 * @param part - The part to make a little brighter, or nothing for none
	 */
	highlight(part: string) {
		for (let i = 0, len = this.meshes.length; i < len; i++) {
			const { material, name } = this.meshes[i]
			const strength = name === part ? highlighted : 0
			const isBulb = this.bulbs.find((light) => light.material === material)
			if (isBulb || !(material instanceof MeshLambertMaterial)) continue
			material.emissive.copy(this.highlightColor).multiplyScalar(strength)
		}
	}

	/**
	 * @param part - The mesh, or whatever it is
	 * @returns Where its middle is on the canvas, from 0 to 1 across and down
	 */
	locate(part: Object3D) {
		const { x, y } = new Box3().setFromObject(part).getCenter(new Vector3()).project(this.camera)
		return { x: (x + 1) / 2, y: (1 - y) / 2 }
	}

	/**
	 * @param lights - Which lights are on
	 */
	setLights(lights: Lights) {
		for (let i = 0, len = this.bulbs.length; i < len; i++) {
			const light = this.bulbs[i]
			light.turn(lights[light.color])
		}
	}

	/**
	 * Shows what a button changes. The board goes darker, so the lights stand out.
	 *
	 * @param effect - What to show, or null for nothing
	 */
	showEffect(effect: Effect | null) {
		const strength = effect ? dimmed : 1
		this.sparks.draw(effect)
		for (let i = 0, len = this.lamps.length; i < len; i++) {
			const { full, lamp } = this.lamps[i]
			lamp.intensity = full * strength
		}
	}

	/**
	 * @param names - The names of some parts
	 * @returns Their meshes
	 */
	takeParts(names: readonly Part[]) {
		return names.map((name) => this.findPart(name)).filter((part) => part !== undefined)
	}

	/**
	 * @param part - The name of a part
	 * @returns Its first mesh
	 */
	private findPart(part: Part) {
		return this.meshes.find(({ name }) => name === part)
	}
}

/**
 * @param canvas - Where to draw. This fails if the browser can't show 3D.
 * @returns The scene
 */
export function newBoardView(canvas: HTMLCanvasElement) {
	return new BoardView(canvas)
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param buttons - The buttons to look through
 * @param mesh - The mesh
 * @returns The button it's part of, if there is one
 */
export function findButton(buttons: readonly PushButton[], mesh: Object3D) {
	return buttons.find(({ group }) => group === mesh.parent)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns A soft light from below, for the back of the board
 */
function createGlow() {
	const glow = new DirectionalLight("#dfeaff", 1.6)
	glow.position.set(30, -120, 40)
	return glow
}

/**
 * @returns The light that comes from everywhere
 */
function createSky() {
	return new HemisphereLight("#ffffff", "#8a7a80", 2.26)
}

/**
 * @returns The main light, which also makes the shadows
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
