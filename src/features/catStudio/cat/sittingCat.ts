// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group, type InstancedMesh } from "three"
import type { CatHead } from "@/shared/catModel/catHead"
import type { CatLook } from "@/shared/catModel/catLooks"
import { newCatMesh } from "@/shared/catModel/catMesh"
import { sway } from "@/shared/catMotions/catPoses"
import { buildSittingBody, headPlaces } from "./sittingBodies"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// How long a blink takes, and the shortest and the longest time between two of them, in seconds.
const blinking = { least: 2.5, length: 0.13, spread: 4 }

// Eyes that open and close slowly, in seconds: how often, and from when they're shut.
const slowBlink = { every: 6, shut: 3.6 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The solid model of a cat. It's only for sitting, and for Muffin's loaf.
export class SittingCat {
	readonly group = new Group()
	private blinkAt = 2
	private readonly body: InstancedMesh
	private readonly head: CatHead
	private readonly headHeight: number
	private readonly look: CatLook

	constructor(look: CatLook, head: CatHead) {
		this.body = newCatMesh(buildSittingBody(look)).mesh
		this.head = head
		this.headHeight = headPlaces[look.name][1]
		this.look = look
		this.group.add(this.body)
	}

	/**
	 * @param now - The time, in seconds
	 * @returns Whether the cat blinks right now
	 */
	blink(now: number) {
		const isBlinking = now > this.blinkAt
		if (now > this.blinkAt + blinking.length)
			this.blinkAt = now + blinking.least + Math.random() * blinking.spread
		return isBlinking
	}

	/**
	 * @param time - The time since it started, in seconds
	 * @returns Whether the eyes are shut
	 */
	breathe(time: number) {
		const breath = sway(time, 0.25, 0)
		this.body.scale.set(1 + breath * 0.012, 1 + breath * 0.02, 1)
		this.head.group.position.y = this.headHeight + breath * 0.25
		return time % slowBlink.every > slowBlink.shut
	}

	takeHead() {
		this.body.scale.setScalar(1)
		this.head.group.position.set(...headPlaces[this.look.name])
		this.group.add(this.head.group)
	}
}

/**
 * @param look - The cat
 * @param head - Its head
 * @returns The cat
 */
export function newSittingCat(look: CatLook, head: CatHead) {
	return new SittingCat(look, head)
}
