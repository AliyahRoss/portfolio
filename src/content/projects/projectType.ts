// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { PhotoInfo } from "@/content/photos"
import type { Area, DiagramKind, PanelColor, PipelinePart } from "@/shared/projects/projectKinds"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type PipelineNotes = Readonly<Record<PipelinePart, string>>

export type Project = {
	acronym?: string // The short name, shown after the full one on the home page.
	name: string
	slug: string // The last part of the page's address, like /projects/risc-v-processor.

	areas: readonly Area[]
	color: PanelColor // The color of its card.
	diagram?: DiagramKind

	details?: ProjectDetails // Leave this out until the project has enough to fill its own page.
	link?: { href: string, label: string }
	summary: string
	tools: readonly string[]
}

export type ProjectDetails = {
	boardText?: string // What the 3D board is for. Only the operating system has these.
	pipelineNotes?: PipelineNotes // What each part of the processor does. Only the processor has these.
	photos: readonly ProjectPhoto[]
	sections: readonly { text: string, title: string }[]
	specs: readonly { label: string, value: string }[]
}

export type ProjectPhoto = PhotoInfo & {
	caption: string
	isWide?: boolean // Whether it takes a whole row, for main photos and small text.
	link?: { href: string, label: string } // Shown after the caption.
	ratio: `${number} / ${number}` // The photo's own width and height, so nothing is cropped.
}
