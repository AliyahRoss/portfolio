// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** The name of a mesh says which part of the board it belongs to. */
export type Part = keyof typeof boardParts | "buttons"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** What each part of the board is called, and what it does while my operating system runs. */
export const boardParts = {
	blueLight: {
		name: "Blue light",
		text: "The most important task lights it for one second. It shares a lock with the long job, so they take turns."
	},
	debug: { name: "Debug chip", text: "Loads the program, and carries the text of the command line to a computer." },
	greenLight: { name: "Green light", text: "A small task flashes it four times a second, and sleeps in between." },
	launchpad: { name: "TI LaunchPad", text: "The red board. It holds the processor and everything it needs to run." },
	orangeLight: {
		name: "Orange light",
		text: "This is the idle task, which has the lowest priority. The other tasks are so busy that it hardly ever gets a turn."
	},
	pins: { name: "Header pins", text: "They connect the processor to the lights and buttons on the blue board." },
	processor: {
		name: "TM4C123GH6PM",
		text: "Runs ten tasks at 40 MHz. It switches between them so fast that they seem to run at the same time."
	},
	redLight: {
		name: "Red light",
		text: "Switches when a long job is done, about every six seconds. The job lets other tasks go first all the time."
	},
	resistors: { name: "Resistors", text: "Each one limits the current, so its light doesn’t burn out." },
	switches: { name: "User switch", text: "My program doesn’t use this one. The reset switch is next to the debug chip." },
	usb: { name: "USB ports", text: "One cable brings the power, the program and the command line." },
	whole: { name: "Blue board", text: "I soldered the lights, buttons and wires to this one by hand." },
	wires: { name: "Wires", text: "Six come from the buttons and four go to the lights. The black one is ground." },
	yellowLight: {
		name: "Yellow light",
		text: "Lights for one second each time another task asks. Requests wait in line, and five are there at the start."
	}
} as const

/**
 * Finds what to say about a part.
 *
 * @param part - The name of its mesh
 * @returns Its name and what it does
 */
export function findPart(part: string) {
	const found = Object.entries(boardParts).find(([name]) => name === part)
	const info = found ? found[1] : boardParts.whole
	return info
}
