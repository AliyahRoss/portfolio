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
import type { Zoomed } from "@/shared/pictureZoom"
import { createCatActor, type CatActor, type Scene as Moment } from "./catActor"
import { catLooks, type CatName } from "./catLooks"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The height that always fits in the picture, and the middle of it. */
const heightShown = 64
const middleHeight = 6

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** How the visitor looks at the cat. */
export type View = Zoomed & {
	/** How far the camera looks down, in radians. A negative number looks up. */
	pitch: number
}

export type StudioView = ReturnType<typeof createStudioView>

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates the 3D scene with one cat at a time, the lights and the camera.
 *
 * @param canvas - Where to draw. This fails if the browser can't show 3D.
 * @returns What's needed to switch between the cats, and to draw and find them
 */
export function createStudioView(canvas: HTMLCanvasElement) {
	const renderer = new WebGLRenderer({ alpha: true, antialias: true, canvas })
	renderer.shadowMap.enabled = true
	renderer.shadowMap.type = PCFShadowMap

	const camera = new PerspectiveCamera(30, 1, 1, 2000)
	const cats: CatActor[] = []
	const ray = new Raycaster()
	const scene = new Scene()
	const eye = { distance: 0, x: 0 }
	const slope = Math.tan(camera.fov * Math.PI / 360) * 2
	scene.add(new HemisphereLight("#fff8f0", "#8f7f86", 2.4), createSun(), createFloor())

	// Each cat is only built when somebody wants to see it
	const _bring = (name: CatName) => {
		const known = cats.find((cat) => cat.name === name)
		const look = catLooks.find((one) => one.name === name)
		if (known) return known
		if (!look) throw new Error("There's no cat with that name.")
		const cat = createCatActor(look)
		cats.push(cat)
		scene.add(cat.group)
		return cat
	}
	let shown = _bring("Kaneki")

	return {
		dispose: () => {
			scene.traverse((item) => {
				if (!(item instanceof Mesh)) return
				const { geometry, material } = item
				geometry.dispose()
				if (material.map) material.map.dispose()
				material.dispose()
				if (item instanceof InstancedMesh) item.dispose()
			})
			renderer.dispose()
		},
		draw: ({ pitch, x, y, zoom }: View, moment: Moment) => {
			const { clientHeight: height, clientWidth: width } = canvas
			if (!height || !width) return
			const { room, shift = 0 } = shown.motion()
			const isFirst = eye.distance === 0
			const speed = moment.isStill || isFirst ? 1 : 1 - Math.exp(-moment.passed * 6)
			const aspect = width / height
			const distance = Math.max(heightShown, room / aspect) / slope
			shown.draw(moment)
			eye.distance += (distance - eye.distance) * speed
			eye.x += (shift - eye.x) * speed
			camera.aspect = aspect
			camera.position.set(
				eye.x,
				middleHeight + Math.sin(pitch) * eye.distance,
				Math.cos(pitch) * eye.distance
			)
			camera.lookAt(eye.x, middleHeight, 0)
			// Draws only the part of the zoomed picture that shows, so it stays sharp
			camera.setViewOffset(width * zoom, height * zoom, width * x, height * y, width, height)
			renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
			renderer.setSize(width, height, false)
			renderer.render(scene, camera)
		},
		getCat: () => shown,
		// Checks whether the cat is at a place on the canvas, from 0 to 1 across and down
		isCatAt: (x: number, y: number) => {
			ray.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), camera)
			return ray.intersectObject(shown.target, false).length > 0
		},
		show: (name: CatName) => {
			shown = _bring(name)
			for (const cat of cats) cat.group.visible = cat === shown
		}
	}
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
 * Creates the main light, which also makes the shadows.
 *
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
