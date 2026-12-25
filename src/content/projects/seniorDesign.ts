// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { catText } from "@/content/placeholder"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
export const seniorDesign: Project = {
	areas: ["Embedded", "Testing"],
	color: "navy",
	details: {
		photos: [],
		sections: [
			{ text: catText(3), title: "My role" },
			{ text: catText(3), title: "The hard part" },
			{ text: catText(3), title: "How we worked" },
			{ text: catText(2), title: "What I learned" }
		],
		specs: [
			{ label: "Role", value: "Technical lead, hardware" },
			{ label: "Scheduling", value: "TDMA" },
			{ label: "Worked with", value: "Frontend and backend teams" }
		]
	},
	diagram: "radioSchedule",
	name: "Wireless senior design project",
	slug: "wireless-senior-design",
	summary: catText(2),
	tools: ["Technical lead", "TDMA", "Hardware"]
}
