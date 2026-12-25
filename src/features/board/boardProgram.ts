// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const allOff = [false, false, false, false] as const
const allOn = [true, true, true, true] as const

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type BoardState = {
	/** How many times the lights have blinked. */
	beat: number
	/** The lights blink by themselves until someone presses a button. */
	isBlinking: boolean
	/** Green, yellow, orange and red. */
	lights: readonly boolean[]
	/** What just happened. */
	note: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** The board before anyone touches it. */
export const firstState: BoardState = {
	beat: 1,
	isBlinking: true,
	lights: [true, false, false, false],
	note: ""
}

/**
 * Blinks the first two lights at different speeds, like two tasks running at once.
 *
 * @param state - The board
 * @returns The board after the next beat
 */
export function blink(state: BoardState): BoardState {
	if (!state.isBlinking) return state
	const beat = state.beat + 1
	return { ...state, beat, lights: [beat % 2 === 1, beat % 6 < 3, false, false] }
}

/**
 * Presses one of the six buttons on the blue board. The first four each switch a light, the fifth turns every light on
 * and the sixth turns them all off.
 *
 * @param state - The board
 * @param button - The number on the button, from 1 to 6
 * @returns The board after the press
 */
export function pressButton(state: BoardState, button: number): BoardState {
	const stopped = { ...state, isBlinking: false }
	switch (button) {
		case 5: return { ...stopped, lights: allOn, note: "All lights on." }
		case 6: return { ...stopped, lights: allOff, note: "All lights off." }
		default: {
			const before = state.isBlinking ? allOff : state.lights
			const lights = before.map((isOn, index) => isOn !== (index === button - 1))
			const mood = lights[button - 1] ? "on" : "off"
			return { ...stopped, lights, note: `Its light is ${mood}.` }
		}
	}
}

/**
 * Presses one of the switches on the red board, which start the program again.
 *
 * @returns The board after the reset
 */
export function reset(): BoardState {
	return { ...firstState, lights: allOff, note: "Everything starts over." }
}
