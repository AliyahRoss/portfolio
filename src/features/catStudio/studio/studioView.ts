// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import {
	DirectionalLight,
	HemisphereLight,
	InstancedMesh,
	Mesh,
	PCFShadowMap,
	PerspectiveCamera,
	PlaneGeometry,
	Raycaster,
	Scene,
	ShadowMaterial,
	Vector2,
	WebGLRenderer
} from "three"
import { newCatActor, type CatActor } from "@/features/catStudio/cat/catActor"
import { catLooks } from "@/features/catStudio/cat/catLooks"
import type { Scene as Moment } from "@/features/catStudio/cat/movingCat"
import { CatName } from "@/shared/cats/catName"
import type { Zoomed } from "@/shared/models/pictureZoom"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The height that always fits in the picture, and the middle of it.
const heightShown = 64
const middleHeight = 6

// The angle of the camera, and the closest and the furthest thing it sees.
const lens = { angle: 30, far: 2000, near: 1 }
const mostPixels = 2 // Sharper pictures than this cost a lot and look the same.
// How much of the picture's height is one step away from the camera.
const slope = Math.tan(lens.angle * Math.PI / 360) * 2

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The 3D scene with one cat at a time, the lights and the camera.
export class StudioView {
	private readonly camera = new PerspectiveCamera(lens.angle, 1, lens.near, lens.far)
	private readonly canvas: HTMLCanvasElement
	private readonly eye = { distance: 0, x: 0 } // Where the camera is: how far away and how far to the side.
	private readonly ray = new Raycaster()
	private readonly renderer: WebGLRenderer
	private readonly scene = new Scene()

	private readonly cats: CatActor[] = []
	private shown: CatActor

	constructor(canvas: HTMLCanvasElement) {
		this.canvas = canvas
		this.renderer = new WebGLRenderer({ alpha: true, antialias: true, canvas })
		this.renderer.shadowMap.enabled = true
		this.renderer.shadowMap.type = PCFShadowMap
		this.scene.add(new HemisphereLight("#fff8f0", "#8f7f86", 2.4), createSun(), createFloor())
		this.shown = this.bring(CatName.kaneki)
	}

	dispose() {
		this.scene.traverse((item) => {
			if (!(item instanceof Mesh)) return
			const { geometry, material } = item
			geometry.dispose()
			if (material.map) material.map.dispose()
			material.dispose()
			if (item instanceof InstancedMesh) item.dispose()
		})
		this.renderer.dispose()
	}

	/**
	 * @param view - How the visitor looks at the cat
	 * @param moment - The moment
	 */
	draw({ pitch, x, y, zoom }: View, moment: Moment) {
		const { camera, eye, renderer } = this
		const { clientHeight: height, clientWidth: width } = this.canvas
		if (!height || !width) return
		camera.aspect = width / height
		this.shown.draw(moment)
		this.moveEye(moment)
		camera.position.set(eye.x, middleHeight + Math.sin(pitch) * eye.distance, Math.cos(pitch) * eye.distance)
		camera.lookAt(eye.x, middleHeight, 0)
		// Draws only the part of the zoomed picture that shows, so it stays sharp
		camera.setViewOffset(width * zoom, height * zoom, width * x, height * y, width, height)
		renderer.setPixelRatio(Math.min(devicePixelRatio, mostPixels))
		renderer.setSize(width, height, false)
		renderer.render(this.scene, camera)
	}

	/**
	 * @returns The cat that shows
	 */
	getCat() {
		return this.shown
	}

	/**
	 * @param x - How far across the canvas, from 0 to 1
	 * @param y - How far down, from 0 to 1
	 * @returns Whether the cat is there
	 */
	isCatAt(x: number, y: number) {
		this.ray.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), this.camera)
		return this.ray.intersectObject(this.shown.target, false).length > 0
	}

	/**
	 * @param name - The cat to show
	 */
	show(name: CatName) {
		this.shown = this.bring(name)
		for (let i = 0, len = this.cats.length; i < len; i++) {
			const cat = this.cats[i]
			cat.group.visible = cat === this.shown
		}
	}

	/**
	 * @param name - The cat
	 * @returns The cat
	 */
	private bring(name: CatName) {
		const known = this.cats.find((cat) => cat.name === name)
		const look = catLooks.find((one) => one.name === name)
		if (known) return known
		if (!look) throw new Error("There's no cat with that name.")
		const cat = newCatActor(look)
		this.cats.push(cat)
		this.scene.add(cat.group)
		return cat
	}

	/**
	 * @param moment - The moment
	 */
	private moveEye({ isStill, passed }: Moment) {
		const { camera, eye } = this
		const { room, shift = 0 } = this.shown.motion()
		const isFirst = eye.distance === 0
		const speed = isStill || isFirst ? 1 : 1 - Math.exp(-passed * 6)
		const distance = Math.max(heightShown, room / camera.aspect) / slope
		eye.distance += (distance - eye.distance) * speed
		eye.x += (shift - eye.x) * speed
	}
}

/**
 * @param canvas - Where to draw. This fails if the browser can't show 3D.
 * @returns The scene, with Kaneki in it
 */
export function newStudioView(canvas: HTMLCanvasElement) {
	return new StudioView(canvas)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// How the visitor looks at the cat.
export type View = Zoomed & {
	pitch: number // How far the camera looks down, in radians. A negative number looks up.
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * Creates the floor, which only shows the shadows.
 *
 * @returns The floor
 */
function createFloor() {
	const floor = new Mesh(new PlaneGeometry(900, 500), new ShadowMaterial({ opacity: 0.28 }))
	floor.position.y = -24
	floor.receiveShadow = true
	floor.rotation.x = -Math.PI / 2
	return floor
}

/**
 * @returns The light
 */
function createSun() {
	const sun = new DirectionalLight("#fff4ea", 3.2)
	sun.castShadow = true
	sun.position.set(-40, 80, 70)
	sun.shadow.bias = -0.0008
	sun.shadow.mapSize.set(2048, 2048)
	sun.shadow.normalBias = 0.4
	Object.assign(sun.shadow.camera, { bottom: -80, far: 340, left: -100, right: 100, top: 80 })
	return sun
}
