// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import {
	ACESFilmicToneMapping,
	Color,
	DirectionalLight,
	Fog,
	HemisphereLight,
	InstancedMesh,
	Material,
	Mesh,
	MeshStandardMaterial,
	Object3D,
	PCFShadowMap,
	PMREMGenerator,
	PlaneGeometry,
	Scene,
	Sprite,
	Texture,
	WebGLRenderer,
	type Camera
} from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { Place, findPlace } from "@/features/signalRun/road/places"
import { createBoardPicture } from "@/features/signalRun/street/boardPicture"
import { blockLength } from "@/features/signalRun/street/placeBlocks"
import { placeLooks } from "@/features/signalRun/street/placeLooks"
import type { Dice } from "@/shared/helpers/dice"
import { catchUp } from "@/shared/helpers/numbers"
import type { Moment } from "./backstage"
import { newSky } from "./sky"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const boardSize = { depth: 2400, width: 1600 }
const changePace = 2 // How quickly the colors change in a new place.
const exposure = 1.12
const fogRange = { from: 300, to: 1040 }
const shadowRoom = { bottom: -210, far: 760, left: -170, near: 10, right: 170, top: 270 }
const shadowSizes = { large: 2048, small: 1024 } // In pixels.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The light, the sky and the ground.
export class Stage {
	readonly world = new Scene()

	private readonly board: MeshStandardMaterial
	private readonly colors: Readonly<Record<Place, PlaceColors>> = {
		[Place.fanRoom]: createColors(Place.fanRoom),
		[Place.mainBoard]: createColors(Place.mainBoard),
		[Place.memoryLane]: createColors(Place.memoryLane),
		[Place.powerSupply]: createColors(Place.powerSupply)
	}
	private readonly fog = new Fog("#000000", fogRange.from, fogRange.to)
	private readonly renderer: WebGLRenderer
	private readonly sky = newSky()
	private readonly sun = new DirectionalLight("#ffffff", 3.5)

	constructor(canvas: HTMLCanvasElement, dice: Dice, isPhone: boolean) {
		this.board = createBoard(dice)
		this.renderer = new WebGLRenderer({ antialias: !isPhone, canvas, powerPreference: "high-performance" })
		this.renderer.shadowMap.enabled = true
		this.renderer.shadowMap.type = PCFShadowMap
		this.renderer.toneMapping = ACESFilmicToneMapping
		this.renderer.toneMappingExposure = exposure
		this.world.fog = this.fog
		this.addGround()
		this.addLight()
		this.addSun(isPhone)
		this.paint(findPlace(0), 1)
	}

	dispose() {
		const { renderer, world } = this
		world.traverse(disposeItem)
		if (world.environment) world.environment.dispose()
		renderer.dispose()
	}

	/**
	 * @param far - How far the spark has run
	 * @param moment - The time
	 * @param camera - Where to look from
	 */
	draw(far: number, { now, passed }: Moment, camera: Camera) {
		const { board, renderer, sky, world } = this
		this.paint(findPlace(far), catchUp(changePace, passed))
		if (board.map) board.map.offset.y = far / blockLength % 1
		sky.twinkle(now)
		renderer.render(world, camera)
	}

	/**
	 * @param width - How wide the picture is
	 * @param height - How tall the picture is
	 * @param sharpness - How many real pixels there are for each one
	 */
	resize(width: number, height: number, sharpness: number) {
		const { renderer } = this
		renderer.setPixelRatio(sharpness)
		renderer.setSize(width, height, false)
	}

	/**
	 * @param hasShadows - Whether to draw shadows, which are slow
	 */
	setShadows(hasShadows: boolean) {
		this.sun.castShadow = hasShadows
	}

	private addGround() {
		const { board, sky, world } = this
		const ground = new Mesh(new PlaneGeometry(boardSize.width, boardSize.depth), board)
		ground.position.set(0, -0.2, -900)
		ground.receiveShadow = true
		ground.rotation.x = -Math.PI / 2
		world.add(ground, sky.mesh)
	}

	// A weak light from everywhere, and a cool one from behind that draws the edges.
	private addLight() {
		const { renderer, world } = this
		const edge = new DirectionalLight("#a9d4ff", 1.5)
		const front = new DirectionalLight("#ffe9d6", 0.75)
		const maker = new PMREMGenerator(renderer)
		const room = new RoomEnvironment()
		edge.position.set(120, 110, -260)
		front.position.set(40, 60, 200)
		world.add(edge, front, new HemisphereLight("#cfe2ff", "#4a4460", 0.95))
		world.environment = maker.fromScene(room, 0.04).texture
		world.environmentIntensity = 0.4
		maker.dispose()
		room.dispose()
	}

	/**
	 * @param isPhone - Whether to go easy on the shadows
	 */
	private addSun(isPhone: boolean) {
		const { sun, world } = this
		const size = isPhone ? shadowSizes.small : shadowSizes.large
		sun.castShadow = true
		sun.position.set(-150, 215, 95)
		sun.shadow.bias = -0.0006
		sun.shadow.mapSize.setScalar(size)
		sun.shadow.normalBias = 0.7
		sun.target.position.set(0, 0, -120)
		Object.assign(sun.shadow.camera, shadowRoom)
		world.add(sun, sun.target)
	}

	/**
	 * @param place - The place
	 * @param share - How far the colors change now, from 0 to 1
	 */
	private paint(place: Place, share: number) {
		const { board, fog, sky, sun } = this
		const next = this.colors[place]
		board.color.lerp(next.board, share)
		fog.color.lerp(next.fog, share)
		sky.paint(next.sky, next.fog, share)
		sun.color.lerp(next.sun, share)
	}
}

/**
 * @param canvas - Where to draw
 * @param dice - The dice
 * @param isPhone - Whether to go easy on the device
 * @returns The stage, with nobody on it
 */
export function newStage(canvas: HTMLCanvasElement, dice: Dice, isPhone: boolean) {
	return new Stage(canvas, dice, isPhone)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type PlaceColors = Readonly<Record<"board" | "fog" | "sky" | "sun", Color>>

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param dice - The dice
 * @returns The surface of the board
 */
function createBoard(dice: Dice) {
	const picture = createBoardPicture(dice)
	picture.repeat.set(boardSize.width / blockLength, boardSize.depth / blockLength)
	return new MeshStandardMaterial({ bumpMap: picture, bumpScale: 3, map: picture, metalness: 0.15, roughness: 0.5 })
}

/**
 * @param place - The place
 * @returns Its colors
 */
function createColors(place: Place): PlaceColors {
	const { board, fog, sky, sun } = placeLooks[place]
	return { board: new Color(board), fog: new Color(fog), sky: new Color(sky), sun: new Color(sun) }
}

/**
 * Gives back the memory that something took. The graphics card doesn't do that by itself.
 *
 * @param item - Anything in the scene
 */
function disposeItem(item: Object3D) {
	if (item instanceof DirectionalLight || item instanceof InstancedMesh) item.dispose()
	if (item instanceof Mesh) item.geometry.dispose()
	if (item instanceof Mesh || item instanceof Sprite) disposeMaterial(item.material)
}

/**
 * @param material - The surface of something
 */
function disposeMaterial(material: Material) {
	const pictures = Object.values(material).filter((value) => value instanceof Texture)
	for (let i = 0, len = pictures.length; i < len; i++) pictures[i].dispose()
	material.dispose()
}
