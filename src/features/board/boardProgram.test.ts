// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { describe, expect, test } from "vitest"
import { blink, firstState, pressButton, reset } from "./boardProgram"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
describe("the buttons", () => {
	test("stop the blinking and switch their own light", () => {
		const state = pressButton(firstState, 3)
		expect(state).toMatchObject({ isBlinking: false, lights: [false, false, true, false] })
		expect(state.note).toBe("Button 3: light on.")
		expect(pressButton(state, 3)).toMatchObject({ lights: [false, false, false, false], note: "Button 3: light off." })
	})

	test("leave the other lights alone", () => {
		const state = pressButton(pressButton(firstState, 1), 4)
		expect(state.lights).toEqual([true, false, false, true])
	})

	test("5 and 6 switch every light", () => {
		const state = pressButton(firstState, 5)
		expect(state.lights).toEqual([true, true, true, true])
		expect(pressButton(state, 6).lights).toEqual([false, false, false, false])
	})
})

describe("blinking", () => {
	test("runs two lights at different speeds", () => {
		let state = firstState
		const seen: string[] = []
		for (let beat = 0; beat < 6; beat++) {
			state = blink(state)
			seen.push(state.lights.map(Number).join(""))
		}
		expect(seen).toEqual(["0100", "1000", "0000", "1000", "0100", "1100"])
	})

	test("does nothing after a button is pressed, until the reset", () => {
		const pressed = pressButton(firstState, 2)
		expect(blink(pressed)).toBe(pressed)
		expect(blink(reset()).lights).not.toEqual(reset().lights)
	})
})
