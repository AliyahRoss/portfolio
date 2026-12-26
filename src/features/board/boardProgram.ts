// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** One step of the program lasts this many milliseconds: the time the green light's task sleeps. */
export const stepTime = 125

const second = 1000 / stepTime

/** The long job takes about five seconds. After it, the most important task gets its turn. */
const roundSteps = 6 * second

/** What each of the six buttons does in a few words, and the parts where something happens. */
export const boardButtons = [
	{ label: "Red on, yellow switches", parts: ["redLight", "yellowLight"] },
	{ label: "Red off, yellow for a second", parts: ["redLight", "yellowLight"] },
	{ label: "Send text, restart green", parts: ["usb", "greenLight"] },
	{ label: "Stop green from flashing", parts: ["greenLight"] },
	{ label: "Raise a task’s priority", parts: ["processor"] },
	{ label: "Test the memory protection", parts: ["processor"] }
] as const

/** The parts where something happens after a reset. */
export const resetParts = ["blueLight", "greenLight", "yellowLight", "redLight"] as const

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type BoardState = {
	/** The green light's task is running. */
	isBlinking: boolean
	lights: Lights
	/** What the last button did. */
	note: string
	/** How often the yellow light's task still has to run. */
	requests: number
	/** How many steps the program has run. */
	step: number
	/** How many steps the yellow light's task still sleeps before it turns the light off. */
	yellowSteps: number
}

/** Which lights are on. Blue is on the red board, and the others are on the blue board. */
export type Lights = Record<"blue" | "green" | "orange" | "red" | "yellow", boolean>

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** The board right after it starts. The top task goes first, and yellow already has five requests waiting. */
export const firstState: BoardState = {
	isBlinking: true,
	lights: { blue: true, green: false, orange: false, red: false, yellow: true },
	note: "",
	requests: 4,
	step: 0,
	yellowSteps: second
}

/**
 * Presses one of the six buttons on the blue board.
 *
 * @param state - The board
 * @param button - The number of the button, from 1 to 6
 * @returns The board after the press
 */
export function pressButton(state: BoardState, button: number): BoardState {
	const { lights, requests } = state
	const next = { ...state, note: describePress(state, button) }
	const step = restartJob(state.step)
	switch (button) {
		case 1: return { ...next, lights: { ...lights, red: true, yellow: !lights.yellow }, step }
		case 2: return { ...next, lights: { ...lights, red: false }, requests: requests + 1, step }
		case 3: return { ...next, isBlinking: true }
		case 4: return { ...next, isBlinking: false }
		default: return next
	}
}

/**
 * Presses the reset switch on the red board, which starts the program again.
 *
 * @returns The board after the reset
 */
export function reset(): BoardState {
	return { ...firstState, note: "Every task starts over." }
}

/**
 * Runs the program for one step. Orange stays off, because the idle task never gets a turn while the others are busy.
 *
 * @param state - The board
 * @returns The board one step later
 */
export function runStep(state: BoardState): BoardState {
	const { isBlinking, lights } = state
	const { isYellow, requests, yellowSteps } = runYellow(state)
	const step = state.step + 1
	const turn = step % roundSteps
	const isJobDone = turn === 0
	return {
		...state,
		lights: {
			...lights,
			// The lock makes them take turns: blue waits for the long job, and the long job waits for blue
			blue: turn < second,
			green: lights.green !== isBlinking,
			red: lights.red !== isJobDone,
			yellow: isYellow
		},
		requests,
		step,
		yellowSteps
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Describes what a button is about to change.
 *
 * @param state - The board before the press
 * @param button - The number of the button, from 1 to 6
 * @returns What happens
 */
function describePress({ isBlinking, lights }: BoardState, button: number) {
	const change = lights.yellow ? "Red turns on, and yellow turns off." : "Red and yellow turn on."
	const restart = isBlinking ? "Green’s task is already running." : "Green’s task starts again."
	const stop = isBlinking ? "Green’s task stops, so it no longer flashes." : "Green’s task is already stopped."
	switch (button) {
		case 1: return change
		case 2: return "Red turns off. Yellow’s task gets a request, and lights it for one second."
		case 3: return `A line of text goes to the computer through the USB port. ${restart}`
		case 4: return `${stop} Button 3 brings it back.`
		case 5: return "No light changes. The long job behind red moves up from priority 6 to 4, ahead of the tasks that read "
			+ "the buttons."
		case 6: return "No light changes. A test task writes to memory that isn’t its own, to try out the memory protection."
		default: return ""
	}
}

/**
 * Starts the long job over. Otherwise it could switch red right after a button did, and hide what the button changed.
 *
 * @param step - How many steps the program has run
 * @returns The step to go on from
 */
function restartJob(step: number) {
	const turn = step % roundSteps
	return step - Math.max(0, turn - second)
}

/**
 * Runs the yellow light's task for one step. It handles one request after the other, one second each.
 *
 * @param state - The board
 * @returns Whether the light is on, and what's left to do
 */
function runYellow({ lights, requests, yellowSteps }: BoardState) {
	if (yellowSteps > 1) return { isYellow: lights.yellow, requests, yellowSteps: yellowSteps - 1 }
	if (requests) return { isYellow: true, requests: requests - 1, yellowSteps: second }
	// Button 1 can turn the light on while the task waits
	const isYellow = yellowSteps === 0 && lights.yellow
	return { isYellow, requests, yellowSteps: 0 }
}
