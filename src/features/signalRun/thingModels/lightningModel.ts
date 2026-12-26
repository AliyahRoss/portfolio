// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry, Group } from "three"
import { createHalo } from "@/features/signalRun/models/halo"
import { newShapes, tones, type Shapes } from "@/features/signalRun/models/shapes"
import { Surface, type Surfaces } from "@/features/signalRun/models/surfaces"
import type { Run } from "@/features/signalRun/rules/run"
import type { Thing } from "@/features/signalRun/things/thing"
import type { Dice } from "@/shared/helpers/dice"
import { GateModel, postX } from "./gateModel"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const bolt = { from: -39, highest: 30, lowest: 17, step: 6, steps: 14, y: 23 }
const boltColors = ["#9fe6ff", "#ffffff"] as const
const boltCount = 3 // The lightning changes between this many shapes.
const boltsPerSecond = 17

const wire = { from: 6, gap: 3.4, rings: 5 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Two posts with lightning in between.
export class LightningModel extends GateModel {
	constructor(
		private readonly bolts: readonly Group[],
		posts: Group
	) {
		const halo = createHalo("#8fd8ff", 1, 0.55)
		halo.position.y = bolt.y
		halo.scale.set(120, 44, 1)
		super(new Group().add(...bolts, posts, halo))
	}

	/**
	 * @param now - The time, in seconds
	 * @param thing - The gate
	 * @param run - The run
	 */
	override draw(now: number, thing: Thing, run: Run) {
		const { bolts } = this
		const shown = Math.floor(now * boltsPerSecond) % boltCount
		super.draw(now, thing, run)
		for (let i = 0; i < boltCount; i++) bolts[i].visible = i === shown
	}
}

/**
 * @param surfaces - The surfaces
 * @param dice - The dice
 * @returns The lightning
 */
export function newLightningModel(surfaces: Surfaces, dice: Dice) {
	const bolts = Array.from({ length: boltCount }, () => createBolt(dice).build(surfaces))
	const posts = newShapes()
	for (let side = -1; side <= 1; side += 2) addPost(posts, side * (postX - 2))
	return new LightningModel(bolts, posts.build(surfaces))
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param shapes - Where to add it
 * @param x - The middle of the post
 */
function addPost(shapes: Shapes, x: number) {
	shapes
		.shade(13, 13, [x, 0, 0])
		.can(6, 3, [x, 0, 0], tones.ink, Surface.plastic)
		.can(2.6, 26, [x, 3, 0], tones.white, Surface.plastic)
		.ball(5.6, [x, 25, 0], tones.silver, Surface.metal)
	for (let i = 0; i < wire.rings; i++)
		shapes.ring(3.8, 1.2, [x, wire.from + i * wire.gap, 0], tones.copper, Surface.metal)
}

/**
 * @param dice - The dice
 * @returns One shape that the lightning can have. It starts and ends at the same height.
 */
function createBolt(dice: Dice) {
	const { from, highest, lowest, step, steps } = bolt
	const shapes = newShapes()
	let y = bolt.y
	for (let i = 0; i < steps; i++) {
		const next = i === steps - 1 ? bolt.y : dice.between(lowest, highest)
		const length = Math.hypot(step, next - y) + 0.8
		const part = new BoxGeometry(length, 2, 2).rotateZ(Math.atan2(next - y, step))
		shapes.add(part, [from + i * step, (y + next) / 2, 0], boltColors[i % boltColors.length], Surface.glow)
		y = next
	}
	return shapes
}
