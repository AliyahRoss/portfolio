// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import {
	Box3,
	BoxGeometry,
	BufferAttribute,
	Color,
	CylinderGeometry,
	Group,
	Matrix4,
	Mesh,
	PlaneGeometry,
	SphereGeometry,
	TorusGeometry,
	type BufferGeometry
} from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import type { Spot } from "@/shared/models/voxels"
import { findPrint, printShape, type Print } from "./prints"
import { Surface, type Surfaces } from "./surfaces"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const tones = { copper: "#d98b4c", gold: "#e3ae55", ink: "#1d1b22", silver: "#cfd5dc", white: "#eef1f4" } as const

const darkest = 0.42 // How much light is left where something touches the board.
const lightFrom = 34 // From this height on, the board takes no light away anymore.
const pictureWidth = 36 // How much room a picture of a surface takes before it repeats.
const onBoard = 6 // Something that starts lower than this stands on the board.

// How many flat pieces a round shape is made of. More look rounder, and are slower on phones.
const roundSteps = { ball: 12, can: 22, edge: 1, ring: 22, tube: 6 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Collects simple shapes, and turns them into one mesh for each surface. Few meshes keep phones fast.
export class Shapes {
	private readonly lists = new Map<Surface, BufferGeometry[]>()

	/**
	 * @param geometry - Any shape
	 * @param at - Where it goes
	 * @param color - Its color
	 * @param surface - What it's made of
	 * @returns The collection
	 */
	add(geometry: BufferGeometry, at: Spot, color: string, surface: Surface) {
		const flat = geometry.index ? geometry.toNonIndexed() : geometry
		flat.translate(...at)
		flat.clearGroups()
		if (surface !== Surface.print && surface !== Surface.shade) wrapPicture(flat)
		paint(flat, color, isLit(surface))
		this.listFor(surface).push(flat)
		return this
	}

	/**
	 * @param radius - How far it is from the middle to the outside
	 * @param at - Its middle
	 * @param color - Its color
	 * @param surface - What it's made of
	 * @returns The collection
	 */
	ball(radius: number, at: Spot, color: string, surface: Surface) {
		return this.add(new SphereGeometry(radius, roundSteps.ball, roundSteps.ball), at, color, surface)
	}

	/**
	 * @param size - How wide, tall and deep it is
	 * @param at - The middle of its lowest side
	 * @param color - Its color
	 * @param look - What it's made of, and how round its edges are
	 * @returns The collection
	 */
	box(size: Spot, [x, y, z]: Spot, color: string, look?: Look) {
		const { round = 0, surface = Surface.plastic } = look || {}
		const geometry = round ? new RoundedBoxGeometry(...size, roundSteps.edge, round) : new BoxGeometry(...size)
		return this.add(geometry, [x, y + size[1] / 2, z], color, surface)
	}

	/**
	 * @param surfaces - The surfaces
	 * @returns The meshes, together
	 */
	build(surfaces: Surfaces) {
		const group = new Group()
		const used = [...this.lists.keys()]
		for (let i = 0, len = used.length; i < len; i++) {
			const surface = used[i]
			const mesh = new Mesh(mergeGeometries(this.listFor(surface)), surfaces[surface])
			const isSolid = isLit(surface)
			mesh.castShadow = isSolid
			mesh.receiveShadow = isSolid
			group.add(mesh)
		}
		return group
	}

	/**
	 * A cylinder that stands up.
	 *
	 * @param radius - How far it is from the middle to the outside
	 * @param height - How tall it is
	 * @param at - The middle of its lowest side
	 * @param color - Its color
	 * @param surface - What it's made of
	 * @returns The collection
	 */
	can(radius: number, height: number, [x, y, z]: Spot, color: string, surface: Surface) {
		const geometry = new CylinderGeometry(radius, radius, height, roundSteps.can)
		return this.add(geometry, [x, y + height / 2, z], color, surface)
	}

	/**
	 * @param surface - What the shapes are made of
	 * @returns All of them
	 */
	listFor(surface: Surface) {
		const list = this.lists.get(surface) || []
		this.lists.set(surface, list)
		return list
	}

	/**
	 * A cylinder that lies across the road.
	 *
	 * @param radius - How far it is from the middle to the outside
	 * @param width - How wide it is
	 * @param at - Its middle
	 * @param color - Its color
	 * @param surface - What it's made of
	 * @returns The collection
	 */
	log(radius: number, width: number, at: Spot, color: string, surface: Surface) {
		const geometry = new CylinderGeometry(radius, radius, width, roundSteps.can).rotateZ(Math.PI / 2)
		return this.add(geometry, at, color, surface)
	}

	/**
	 * Puts a finished thing somewhere.
	 *
	 * @param other - The shapes of the thing. They can't be used again after this.
	 * @param at - Where it goes
	 * @param yaw - How far it's turned, in radians
	 * @returns The collection
	 */
	place(other: Shapes, at: Spot, yaw: number) {
		const turn = new Matrix4().makeRotationY(yaw).setPosition(...at)
		const used = [...other.lists.keys()]
		for (let i = 0, len = used.length; i < len; i++) {
			const moved = other.listFor(used[i]).map((geometry) => geometry.applyMatrix4(turn))
			this.listFor(used[i]).push(...moved)
		}
		return this
	}

	/**
	 * @param print - What it says
	 * @param width - How wide it is
	 * @param at - Its middle
	 * @param color - Its color
	 * @param turn - How far it's turned around, in radians, and whether it lies on its back
	 * @returns The collection
	 */
	print(print: Print, width: number, at: Spot, color: string, turn?: { isFlat?: boolean, yaw?: number }) {
		const { isFlat = false, yaw = 0 } = turn || {}
		const geometry = new PlaneGeometry(width, width / printShape)
		const { height, left, low, width: share } = findPrint(print)
		const { uv } = geometry.attributes
		for (let i = 0; i < uv.count; i++) uv.setXY(i, left + uv.getX(i) * share, low + uv.getY(i) * height)
		if (isFlat) geometry.rotateX(-Math.PI / 2)
		return this.add(geometry.rotateY(yaw), at, color, Surface.print)
	}

	/**
	 * @param radius - How far it is from the middle to the tube
	 * @param tube - How thick the tube is
	 * @param at - Its middle
	 * @param color - Its color
	 * @param surface - What it's made of
	 * @returns The collection, with a ring that lies flat
	 */
	ring(radius: number, tube: number, at: Spot, color: string, surface: Surface) {
		const geometry = new TorusGeometry(radius, tube, roundSteps.tube, roundSteps.ring).rotateX(Math.PI / 2)
		return this.add(geometry, at, color, surface)
	}

	/**
	 * The soft dark spot under something.
	 *
	 * @param width - How wide the thing is
	 * @param depth - How deep the thing is
	 * @param at - The middle of its lowest side
	 * @returns The collection
	 */
	shade(width: number, depth: number, [x, y, z]: Spot) {
		const geometry = new PlaneGeometry(width * 1.75, depth * 1.75).rotateX(-Math.PI / 2)
		return this.add(geometry, [x, y + 0.12, z], "#ffffff", Surface.shade)
	}
}

/**
 * @returns A collection with nothing in it
 */
export function newShapes() {
	return new Shapes()
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type Look = {
	round?: number
	surface?: Surface
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param surface - The surface
 * @returns Whether light and shadows fall on it
 */
function isLit(surface: Surface) {
	return surface !== Surface.glow && surface !== Surface.print && surface !== Surface.shade
}

/**
 * Colors a shape. Things that stand on the board get darker toward the bottom, where less light gets in.
 *
 * @param geometry - The shape
 * @param color - Its color
 * @param isSolid - Whether light falls on it
 */
function paint(geometry: BufferGeometry, color: string, isSolid: boolean) {
	const { position } = geometry.attributes
	const tint = new Color(color)
	const colors = new Float32Array(position.count * 3)
	const { max, min } = new Box3().setFromBufferAttribute(position as BufferAttribute)
	const isTall = min.y < onBoard && max.y > onBoard
	for (let i = 0; i < position.count; i++) {
		const share = Math.min(1, Math.max(0, position.getY(i)) / lightFrom)
		const light = isSolid && isTall ? darkest + (1 - darkest) * Math.sqrt(share) : 1
		colors.set([tint.r * light, tint.g * light, tint.b * light], i * 3)
	}
	geometry.setAttribute("color", new BufferAttribute(colors, 3))
}

/**
 * Wraps the picture of the surface around a shape, so it's the same size everywhere.
 *
 * @param geometry - The shape. Every three points are one triangle.
 */
function wrapPicture(geometry: BufferGeometry) {
	const { normal, position, uv } = geometry.attributes
	for (let i = 0; i < position.count; i++) {
		const first = i - i % 3 // All three points of a triangle look the same way, or the picture would tear.
		const across = Math.abs(normal.getX(first) + normal.getX(first + 1) + normal.getX(first + 2))
		const up = Math.abs(normal.getY(first) + normal.getY(first + 1) + normal.getY(first + 2))
		const along = Math.abs(normal.getZ(first) + normal.getZ(first + 1) + normal.getZ(first + 2))
		const isSide = across > up && across > along
		const u = isSide ? position.getZ(i) : position.getX(i)
		const v = up >= across && up >= along ? position.getZ(i) : position.getY(i)
		uv.setXY(i, u / pictureWidth, v / pictureWidth)
	}
}
