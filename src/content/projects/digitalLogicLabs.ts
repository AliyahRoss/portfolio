// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Area, DiagramKind, PanelColor } from "@/shared/projects/projectKinds"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

export const digitalLogicLabs: Project = {
	name: "Digital logic labs",
	slug: "digital-logic-labs",

	areas: [Area.fpga],
	color: PanelColor.navy,
	diagram: DiagramKind.logicGates,

	details: {
		photos: [
			{
				alt: "A large breadboard with logic chips, small switches, colorful wires and glowing green lights",
				caption: "Logic chips on a breadboard, with switches going in and lights coming out.",
				ratio: "3 / 4",
				src: "/photos/logic-breadboard.jpg"
			}
		],
		sections: [
			{
				text: "These labs start with single logic gates and work up to circuits that keep time. I built "
					+ "barrel shifters, which move a whole number sideways in one step, along with counters, clock "
					+ "dividers and LED controls. I also drove seven-segment displays that share their wires and "
					+ "take turns so fast that they all seem to be on.",
				title: "What I built"
			},
			{
				text: "Hardware doesn’t run line by line like a program. Everything happens at once, and the clock "
					+ "decides when it counts. Learning to think that way was the real lesson, and my processor "
					+ "and I2C controller both build on it.",
				title: "The hard part"
			},
			{
				text: "I connected each design to the switches, buttons and lights on the board, and tried it by "
					+ "hand. When the lights disagreed with me, I looked at the waveforms to find out which signal "
					+ "was wrong.",
				title: "How I tested it"
			},
			{
				text: "George Boole turned logic into algebra in the 1800s. In 1937 Claude Shannon showed that "
					+ "switches could do that algebra, and digital circuits have been built on the idea ever "
					+ "since.",
				title: "The history"
			}
		],
		specs: [
			{ label: "Language", value: "SystemVerilog" },
			{ label: "Tools", value: "Quartus, Vivado" },
			{ label: "Board", value: "Terasic DE10-Lite" }
		]
	},
	summary: "Where it all started: counters, shifters, blinking lights and number displays, built from "
		+ "logic gates up. I learned to debug here, one switch and one waveform at a time.",
	tools: ["SystemVerilog", "Quartus", "Vivado"]
}
