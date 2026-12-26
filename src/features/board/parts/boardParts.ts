// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { LightColor } from "./boardColors"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// The name of a mesh says which part of the board it belongs to.
export enum Part {
	blueLight = "blueLight",
	greenLight = "greenLight",
	orangeLight = "orangeLight",
	redLight = "redLight",
	yellowLight = "yellowLight",

	buttons = "buttons",
	pins = "pins",
	resistors = "resistors",
	whole = "whole",
	wires = "wires",

	debug = "debug",
	launchpad = "launchpad",
	processor = "processor",
	switches = "switches",
	usb = "usb"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// What each part of the board is called, and what it does while my operating system runs.
export const boardParts: ReadonlyMap<string, PartNote> = new Map([
	[Part.blueLight, {
		name: "Blue light",
		text: "The most important task lights it for one second. It shares a lock with the long job, so they take turns."
	}],
	[Part.debug, {
		name: "Debug chip",
		text: "Loads the program, and carries the text of the command line to a computer."
	}],
	[Part.greenLight, {
		name: "Green light",
		text: "A small task flashes it four times a second, and sleeps in between."
	}],
	[Part.launchpad, {
		name: "TI LaunchPad",
		text: "The red board. It holds the processor and everything it needs to run."
	}],
	[Part.orangeLight, {
		name: "Orange light",
		text: "This is the idle task, which has the lowest priority. The other tasks are so busy that it hardly ever gets a turn."
	}],
	[Part.pins, {
		name: "Header pins",
		text: "They connect the processor to the lights and buttons on the blue board."
	}],
	[Part.processor, {
		name: "TM4C123GH6PM",
		text: "Runs ten tasks at 40 MHz. It switches between them so fast that they seem to run at the same time."
	}],
	[Part.redLight, {
		name: "Red light",
		text: "Switches when a long job is done, about every six seconds. The job lets other tasks go first all the time."
	}],
	[Part.resistors, {
		name: "Resistors",
		text: "Each one limits the current, so its light doesn’t burn out."
	}],
	[Part.switches, {
		name: "User switch",
		text: "My program doesn’t use this one. The reset switch is next to the debug chip."
	}],
	[Part.usb, {
		name: "USB ports",
		text: "One cable brings the power, the program and the command line."
	}],
	[Part.whole, {
		name: "Blue board",
		text: "I soldered the lights, buttons and wires to this one by hand."
	}],
	[Part.wires, {
		name: "Wires",
		text: "Six come from the buttons and four go to the lights. The black one is ground."
	}],
	[Part.yellowLight, {
		name: "Yellow light",
		text: "Lights for one second each time another task asks. Requests wait in line, and five are there at the start."
	}]
])

export const lightParts: Readonly<Record<LightColor, Part>> = {
	[LightColor.blue]: Part.blueLight,
	[LightColor.green]: Part.greenLight,
	[LightColor.orange]: Part.orangeLight,
	[LightColor.red]: Part.redLight,
	[LightColor.yellow]: Part.yellowLight
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// What a part is called, and what it does.
export type PartNote = { name: string, text: string }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param part - The name of its mesh
 * @returns What to say about it. Anything without a note of its own belongs to the blue board.
 */
export function findPartNote(part: string) {
	return boardParts.get(part) || boardParts.get(Part.whole) || null
}
