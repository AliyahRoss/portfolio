// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { catText } from "@/content/placeholder"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
export const operatingSystem: Project = {
	acronym: "RTOS",
	areas: ["Embedded"],
	color: "espresso",
	details: {
		boardText: "I built this board to prove that the operating system works on real hardware.",
		photos: [],
		sections: [
			{ text: catText(4), title: "What I built" },
			{ text: catText(3), title: "The hard part" },
			{ text: catText(3), title: "How I tested it" },
			{ text: catText(2), title: "The history" }
		],
		specs: [
			{ label: "Languages", value: "C, ARM assembly" },
			{ label: "Hardware", value: "TI TM4C123GH6PM" },
			{ label: "Processor", value: "ARM Cortex-M4F" },
			{ label: "Priority levels", value: "8" },
			{ label: "Source code", value: "Private" }
		]
	},
	diagram: "taskTimeline",
	name: "Real-time operating system",
	slug: "real-time-operating-system",
	summary: catText(2),
	tools: ["C", "ARM assembly", "TM4C123GH6PM"]
}
