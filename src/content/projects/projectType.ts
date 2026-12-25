// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { PhotoInfo } from "@/content/photos"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** What a project is about. The filters on the projects page use these. */
export type Area = "Embedded" | "FPGA" | "Software" | "Testing"

/** The drawing that goes with a project. */
export type Diagram = "i2cTiming" | "pipeline" | "radioSchedule" | "taskTimeline"

export type Project = {
	areas: readonly Area[]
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
	photos: readonly PhotoInfo[]
	sections: readonly { text: string, title: string }[]
	specs: readonly { label: string, value: string }[]
}
