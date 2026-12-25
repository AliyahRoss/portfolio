// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** What each part of the board says when it's pressed. */
export const partNotes = {
	debug: "Loads programs, and lets a computer pause the processor.",
	leds: "A blinking light is the quickest proof that a task is alive.",
	pins: "These pins carry signals down to the blue board.",
	processor: "The processor that runs my operating system.",
	usb: "Power, programs and text all share this port.",
	whole: "The board I wired. Drag to turn it, or press its buttons.",
	wires: "Signal wires, plus one black wire for ground."
} as const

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
	note: partNotes.whole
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
	if (button === 5) return { ...stopped, lights: allOn, note: "All lights on." }
	if (button === 6) return { ...stopped, lights: allOff, note: "All lights off." }
	const before = state.isBlinking ? allOff : state.lights
	const lights = before.map((isOn, index) => isOn !== (index === button - 1))
	const mood = lights[button - 1] ? "on" : "off"
	return { ...stopped, lights, note: `Button ${button}: light ${mood}.` }
}

/**
 * Presses one of the switches on the red board, which start the program again.
 *
 * @returns The board after the reset
 */
export function reset(): BoardState {
	return { ...firstState, lights: allOff, note: "Reset. Everything starts over." }
}
