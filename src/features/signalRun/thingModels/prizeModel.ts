// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry } from "three"
import { createHalo } from "@/features/signalRun/models/halo"
import { newShapes, tones } from "@/features/signalRun/models/shapes"
import { Surface, type Surfaces } from "@/features/signalRun/models/surfaces"
import { createYarnBall } from "@/features/signalRun/models/yarnBall"
import type { Run } from "@/features/signalRun/rules/run"
import type { Thing } from "@/features/signalRun/things/thing"
import { ThingKind } from "@/features/signalRun/things/thingKind"
import type { Spot } from "@/shared/models/voxels"
import { ThingModel } from "./thingModel"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const floating = { height: 2, pace: 4, spin: 2 }

const heart = { cube: 1.7, picture: "011011011111111111111011111000111000001000", width: 7 } // From the top left.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Something good. It floats up and down, and turns around.
export class PrizeModel extends ThingModel {
	/**
	 * @param now - The time, in seconds
	 * @param thing - The prize
	 * @param run - The run
	 */
	override draw(now: number, thing: Thing, run: Run) {
		const { position, rotation } = this.group
		super.draw(now, thing, run)
		position.y += Math.sin(now * floating.pace) * floating.height
		rotation.y = now * floating.spin
	}
}

/**
 * @param kind - The prize
 * @param surfaces - The surfaces
 * @returns The prize. All of them float in a bubble, except the yarn.
 */
export function newPrizeModel(kind: ThingKind, surfaces: Surfaces) {
	const color = findColor(kind)
	const group = new Group().add(createHalo(color, 52, 0.5))
	switch (kind) {
		case ThingKind.heart: group.add(createHeart().build(surfaces), createBubble(color)); break
		case ThingKind.magnet: group.add(createMagnet().build(surfaces), createBubble(color)); break
		case ThingKind.shield: group.add(createFuse().build(surfaces), createBubble(color)); break
		case ThingKind.yarn: group.add(createYarnBall()); break
	}
	return new PrizeModel(group)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param color - Its color
 * @returns The bubble around a prize
 */
function createBubble(color: string) {
	return new Mesh(new SphereGeometry(10.5, 28, 20), new MeshStandardMaterial({
		color,
		depthWrite: false,
		metalness: 0.1,
		opacity: 0.24,
		roughness: 0.08,
		transparent: true
	}))
}

/**
 * @returns A fuse, which is what a shield is on a circuit board
 */
function createFuse() {
	return newShapes()
		.log(3.4, 9, [0, 0, 0], "#c9f0ff", Surface.plastic)
		.log(3.8, 3, [-5, 0, 0], tones.silver, Surface.metal)
		.log(3.8, 3, [5, 0, 0], tones.silver, Surface.metal)
		.log(3.5, 1, [0, 0, 0], "#ff9a3d", Surface.glow)
}

/**
 * @returns A heart, made of cubes
 */
function createHeart() {
	const { cube, picture, width } = heart
	const shapes = newShapes()
	for (let i = 0, len = picture.length; i < len; i++) {
		const spot: Spot = [(i % width - 3) * cube, (2 - Math.floor(i / width)) * cube, 0]
		if (picture[i] === "1") shapes.box([cube, cube, 3.4], spot, "#ff4f7e", { round: 0.3 })
	}
	return shapes
}

/**
 * @returns A magnet that points down
 */
function createMagnet() {
	const shapes = newShapes()
	shapes.add(new TorusGeometry(4.4, 1.7, 10, 24, Math.PI), [0, 0, 0], "#e8372e", Surface.plastic)
	for (let side = -1; side <= 1; side += 2)
		shapes
			.box([3.4, 4, 3.4], [side * 4.4, -4, 0], "#e8372e", { round: 0.5 })
			.box([3.5, 2.6, 3.5], [side * 4.4, -6.4, 0], tones.silver, { round: 0.4, surface: Surface.metal })
	return shapes
}

/**
 * @param kind - The prize
 * @returns The color of its glow
 */
function findColor(kind: ThingKind) {
	switch (kind) {
		case ThingKind.heart: return "#ff6d92"
		case ThingKind.magnet: return "#ff6a5e"
		case ThingKind.shield: return "#6fd4ff"
		case ThingKind.yarn: return "#ff9cc0"
		default: return tones.white
	}
}
