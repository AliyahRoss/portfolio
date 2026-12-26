// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Area, DiagramKind, PanelColor } from "@/shared/projects/projectKinds"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

export const operatingSystem: Project = {
	acronym: "RTOS",
	name: "Real-time operating system",
	slug: "real-time-operating-system",

	areas: [Area.embedded],
	color: PanelColor.espresso,
	diagram: DiagramKind.taskTimeline,

	details: {
		boardText: "I built this board to prove that the operating system works on real hardware.",
		photos: [
			{
				alt: "My hand holding a blue circuit board with a green, a yellow, an orange and a red light",
				caption: "The board early on, with its lights in place and no buttons yet.",
				ratio: "3 / 4",
				src: "/photos/rtos-board.jpg"
			},
			{
				alt: "A red LaunchPad connected by colorful wires to a breadboard with a blue and a green light on",
				caption: "The same kind of LaunchPad, wired to lights and buttons on a breadboard.",
				ratio: "3 / 4",
				src: "/photos/launchpad-breadboard.jpg"
			}
		],
		sections: [
			{
				text: "This project started from a framework we got in class, and I wrote the parts that "
					+ "make it an operating system. It creates tasks, switches between them, and gives each one a "
					+ "turn based on eight priority levels. Tasks can share things safely with semaphores and "
					+ "mutexes, and memory protection keeps them out of each other’s space. There’s also a small "
					+ "command line for looking at the tasks and controlling them while they run.",
				title: "What I built"
			},
			{
				text: "Switching tasks means stopping one in the middle of its work and bringing it back "
					+ "later as if nothing happened. Every register has to be exactly where the task left it, and "
					+ "that part is written in assembly. If one is off, the crash often shows up somewhere else "
					+ "entirely.",
				title: "The hard part"
			},
			{
				text: "I built a board with lights and buttons, and gave the tasks something you can see. If "
					+ "a light stops flashing on time, a task isn’t getting its turn. For everything a light can’t "
					+ "show, the system reports over a serial cable, and it explains what happened when a task "
					+ "does something it shouldn’t.",
				title: "How I tested it"
			},
			{
				text: "During the Apollo 11 landing, the guidance computer had more work than it could "
					+ "handle. It dropped the less important jobs, kept the critical ones running, and the landing "
					+ "went on. Priorities matter.",
				title: "The history"
			}
		],
		specs: [
			{ label: "Languages", value: "C, ARM assembly" },
			{ label: "Hardware", value: "TI TM4C123GH6PM" },
			{ label: "Processor", value: "ARM Cortex-M4F" },
			{ label: "Priority levels", value: "8" },
			{ label: "Source code", value: "Private" }
		]
	},
	summary: "An operating system I built on bare metal, down to the assembly that switches between tasks. "
		+ "It schedules by priority, with semaphores, mutexes and its own memory allocator, and it uses the "
		+ "processor’s memory protection to keep one bad task from taking down the rest. It even has its own "
		+ "command line.",
	tools: ["C", "ARM assembly", "TM4C123GH6PM"]
}
