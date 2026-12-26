// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Area, DiagramKind, PanelColor } from "@/shared/projects/projectKinds"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

export const petFeeder: Project = {
	name: "Automatic pet feeder",
	slug: "automatic-pet-feeder",

	areas: [Area.embedded],
	color: PanelColor.cerulean,
	diagram: DiagramKind.petFeeder,

	details: {
		photos: [],
		sections: [
			{
				text: "This is a prototype that feeds a pet without anyone standing next to it. An STM32 turns a "
					+ "stepper motor in small half steps, the motor turns a wheel, and food drops into the bowl. A "
					+ "beam of infrared light checks that something really fell. There’s also a keypad, a small "
					+ "screen, and a serial connection that reports what the sensor and motor are doing.",
				title: "What I built"
			},
			{
				text: "Dry food gets stuck, and a motor can’t tell. If the beam doesn’t see any food, the feeder "
					+ "turns the wheel back and tries again. I designed it to report a jam after three failed "
					+ "tries, because at that point it needs a person.",
				title: "The hard part"
			},
			{
				text: "I followed it over the serial connection, which shows each step of the motor and each "
					+ "change of the sensor. That made it clear whether a problem was in the code, the wiring or "
					+ "the food.",
				title: "How I tested it"
			},
			{
				text: "I started looking into feeding on a schedule, using the chip’s built-in clock to keep the "
					+ "time and the day of the week. My kitties already keep that schedule, but they aren’t very "
					+ "precise about it.",
				title: "What I’d add next"
			}
		],
		specs: [
			{ label: "Language", value: "Bare-metal C" },
			{ label: "Board", value: "STM32 NUCLEO-F446RE" },
			{ label: "Motor", value: "28BYJ-48 stepper, ULN2003 driver" },
			{ label: "Sensor", value: "Infrared break-beam" },
			{ label: "Controls", value: "I2C keypad and character LCD" }
		]
	},
	summary: "A prototype that serves food with a small motor and checks that it really came out. If the "
		+ "food jams, it backs up and tries again, because my kitties don’t accept excuses.",
	tools: ["C", "STM32"]
}
