// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { describe, expect, test } from "vitest"
import { slide, zoomAt } from "@/shared/models/pictureZoom"
import { aimCamera, fitDistance, type Look } from "./boardCamera"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const start: Look = { pitch: 0.7, x: 0, y: 0, yaw: -0.5, zoom: 1 }

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

describe("the camera", () => {
	test("looks from the front, from above and from below", () => {
		expect(aimCamera({ pitch: 0, yaw: 0 }).from).toEqual([0, 0, 1])
		expect(aimCamera({ pitch: Math.PI / 2, yaw: 0 }).from[1]).toBeCloseTo(1)
		expect(aimCamera({ pitch: -Math.PI / 2, yaw: 0 }).from[1]).toBeCloseTo(-1)
	})

	test("is upside down after half a turn over the top", () => {
		expect(aimCamera({ pitch: Math.PI, yaw: 0 }).up[1]).toBeCloseTo(-1)
	})

	test("moves smoothly, all the way around", () => {
		let last = fitDistance({ pitch: 0, yaw: 0.6 }, 1.4, 0.23)
		for (let pitch = 0; pitch < 7; pitch += 0.02) {
			const distance = fitDistance({ pitch, yaw: 0.6 }, 1.4, 0.23)
			expect(Math.abs(distance - last)).toBeLessThan(8)
			last = distance
		}
	})

	test("backs away when the picture is narrow", () => {
		expect(fitDistance(start, 0.8, 0.23)).toBeGreaterThan(fitDistance(start, 1.4, 0.23))
	})
})

describe("zooming", () => {
	test("keeps the place under the mouse where it is", () => {
		const spot = { x: 0.8, y: 0.3 }
		const near = zoomAt(zoomAt(start, 2, spot), 1.5, spot)
		expect(near.zoom).toBe(3)
		expect((near.x + spot.x) / near.zoom).toBeCloseTo(spot.x)
		expect((near.y + spot.y) / near.zoom).toBeCloseTo(spot.y)
	})

	test("stops at the whole board and at five times its size", () => {
		expect(zoomAt(start, 0.5, { x: 0.5, y: 0.5 })).toEqual(start)
		expect(zoomAt(start, 50, { x: 0.5, y: 0.5 }).zoom).toBe(5)
	})

	test("never shows anything outside of the picture", () => {
		const near = zoomAt(start, 2, { x: 0.5, y: 0.5 })
		expect(slide(near, 9, -9)).toMatchObject({ x: 0, y: 1 })
	})
})
