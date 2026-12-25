// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** What each part of the board is called, and what it does. */
export const boardParts = {
	debug: { name: "Debug chip", text: "Loads programs, and lets a computer pause the processor." },
	launchpad: { name: "TI LaunchPad", text: "The red board. It holds the processor and everything it needs to run." },
	leds: { name: "Lights", text: "A blinking light is the quickest proof that a task is alive." },
	pins: { name: "Header pins", text: "These pins carry signals down to the blue board." },
	processor: { name: "TM4C123GH6PM", text: "The processor that runs my operating system." },
	resistors: { name: "Resistors", text: "Each one limits the current, so its light doesn’t burn out." },
	usb: { name: "USB ports", text: "Power, programs and text all share these ports." },
	whole: { name: "Blue board", text: "I soldered the lights, buttons and wires to this one by hand." },
	wires: { name: "Wires", text: "Signal wires, plus one black wire for ground." }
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
