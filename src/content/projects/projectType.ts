// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { PhotoInfo } from "@/content/photos"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** What a project can be about. The projects page has a filter for each one, in this order. */
export const areas = ["FPGA", "Testing", "Embedded", "Software"] as const

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Area = typeof areas[number]

/** The drawing that goes with a project. */
export type Diagram =
	| "logicGates"
	| "noiseFilter"
	| "oscilloscope"
	| "petFeeder"
	| "pipeline"
	| "radioSchedule"
	| "taskTimeline"

export type PipelineNotes = Record<
	"Decode" | "Execute" | "Fetch" | "Forwarding" | "Memory" | "Overview" | "Write back",
	string
>

export type Project = {
	/** The short name, shown after the full one on the home page. */
	acronym?: string
	areas: readonly Area[]
	/** The color of its card. */
	color: "cerulean" | "espresso" | "navy" | "wine"
	/** Leave this out until the project has enough to fill its own page. */
	details?: ProjectDetails
	diagram?: Diagram
	link?: { href: string, label: string }
	name: string
	/** The last part of the page's address, like /projects/risc-v-processor. */
	slug: string
	summary: string
	tools: readonly string[]
}

export type ProjectDetails = {
	/** What the 3D board is for. Only the operating system has these. */
	boardText?: string
	/** What each part of the processor does. Only the processor has these. */
	pipelineNotes?: PipelineNotes
	photos: readonly PhotoInfo[]
	sections: readonly { text: string, title: string }[]
	specs: readonly { label: string, value: string }[]
}
