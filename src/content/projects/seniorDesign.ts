// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Area, DiagramKind, PanelColor } from "@/shared/projects/projectKinds"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

export const seniorDesign: Project = {
	name: "Wireless senior design project",
	slug: "wireless-senior-design",

	areas: [Area.embedded, Area.testing],
	color: PanelColor.navy,
	diagram: DiagramKind.radioSchedule,

	details: {
		photos: [
			{
				alt: "Five people smiling around a pair of wooden legs with small sensors, in front of a poster",
				caption: "Our team, with the wooden legs we used for testing. They squat the same way every time, "
					+ "so the data stayed consistent.",
				link: { href: "https://www.instagram.com/p/DblebrDj8QI/?img_index=4", label: "See UTA’s post on Instagram" },
				ratio: "1284 / 844",
				src: "/photos/senior-design-group.jpg"
			},
			{
				alt: "A workbench by a window, covered in cables, connectors, tools and a soldering iron",
				caption: "The workbench. I blurred our notes to keep the details of the project private.",
				ratio: "3 / 4",
				src: "/photos/senior-design-workbench.jpg"
			}
		],
		sections: [
			{
				text: "I was the technical lead for the hardware. I worked on the devices, the firmware they "
					+ "run, and the coordinator that keeps them in step. I also helped lay out the circuit board, "
					+ "and worked with the frontend and backend teams so that all the pieces fit together.",
				title: "My role"
			},
			{
				text: "When many radios share one channel, they can’t all talk at once. We used TDMA, which "
					+ "means everyone gets a turn: the coordinator sends a signal, and each device answers in its "
					+ "own time slot. If a message goes missing, the coordinator asks for it again.",
				title: "The hard part"
			},
			{
				text: "The hardware, frontend and backend teams all depended on each other, so we had to "
					+ "agree early on what the data would look like. Regular demos kept us honest, because it "
					+ "either worked in front of people or it didn’t. I also wrote up our test results, so that "
					+ "decisions came from numbers and not from guesses.",
				title: "How we worked"
			},
			{
				text: "Leading is mostly communication. A clear explanation at the right time saved us more "
					+ "hours than any clever piece of code.",
				title: "What I learned"
			}
		],
		specs: [
			{ label: "Role", value: "Technical lead, hardware" },
			{ label: "Scheduling", value: "TDMA" },
			{ label: "Worked with", value: "Frontend and backend teams" }
		]
	},
	summary: "I was the technical lead for a wireless system where many devices share one radio channel, "
		+ "each in its own split-second time slot. I led it from the first hardware and firmware through the final "
		+ "reliability tests. That meant writing the firmware, designing the timing that keeps every device in "
		+ "step, and testing it all for range, interference and stability.",
	tools: ["Technical lead", "TDMA", "Hardware"]
}
