// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { describe, expect, test } from "vitest"
import { MotionName, findMotion } from "./catMotions"
import { findPose, mixPoses, stand, type CatBody, type Pose } from "./catPoses"
import { moveMoth } from "./hunting"
import { moveChip } from "./knocking"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const body: CatBody = { gap: 5, isSmall: false, legLength: 11, sit: { ...stand, pitch: -40 } }
const names = Object.values(MotionName)

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

describe("every motion", () => {
	test.each(names)("%s says something and always has a complete pose", (name) => {
		const { length = 12, note, pose } = findMotion(name)
		expect(note).not.toBe("")
		if (!pose) return
		for (let time = 0; time <= length; time += 0.05) {
			const now = pose(time, body)
			expect(Object.keys(now).sort()).toEqual(Object.keys(stand).sort())
			expect(Object.values(now).filter((value) => !Number.isFinite(value))).toEqual([])
		}
	})
})

describe("poses", () => {
	const low: Pose = { ...stand, nod: 0 }
	const high: Pose = { ...stand, nod: 10 }

	test("mix by share", () => {
		expect(mixPoses(low, high, 0.3).nod).toBeCloseTo(3)
	})

	test("stay at the first and last moment", () => {
		const moments = [[1, low], [2, high]] as const
		expect(findPose(moments, 0).nod).toBe(0)
		expect(findPose(moments, 1.5).nod).toBeCloseTo(5)
		expect(findPose(moments, 9).nod).toBe(10)
	})
})

test("the chip only falls after the third tap", () => {
	expect(moveChip(2.5).up).toBeCloseTo(0)
	expect(moveChip(5).up).toBe(-23)
})

test("the moth gets away", () => {
	expect(moveMoth(7).y).toBeGreaterThan(moveMoth(1).y + 20)
})
