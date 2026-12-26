// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { ColorSwatch } from "@/components/custom/designSystem/ColorSwatch/ColorSwatch"
import { Specimen } from "@/components/custom/designSystem/Specimen/Specimen"
import { SpecimenLayout } from "@/components/custom/designSystem/Specimen/specimenLayout"
import { Panel } from "@/components/custom/layout/Panel/Panel"
import { PanelColor } from "@/shared/projects/projectKinds"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const colors = [
	{ name: "page", use: "Page background" },
	{ name: "card", use: "Card background" },

	{ name: "text", use: "Body text" },
	{ name: "text-muted", use: "Details and hints" },
	{ name: "heading", use: "Headings and errors" },

	{ name: "accent", use: "Focus, traces and lines" },
	{ name: "action", use: "Main buttons" },
	{ name: "action-text", use: "Text on main buttons" },

	{ name: "field-edge", use: "Text box borders" },
	{ name: "divider", use: "Lines between things" },

	{ name: "signal", use: "Second color in drawings" },
	{ name: "tint", use: "Boxes in drawings" }
]

// The colors of the panels, in the order the page shows them.
const panels = [PanelColor.wine, PanelColor.cerulean, PanelColor.espresso, PanelColor.navy, PanelColor.night]

const spaces = [1, 2, 3, 4, 5, 6, 7, 8, 9]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The examples
 */
export function StyleSamples() {
	return (
		<>
			<ColorSamples />
			<TypeSamples />
			<SpaceSamples />
		</>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The examples
 */
function ColorSamples() {
	return (
		<>
			<Specimen layout={SpecimenLayout.grid} title="Colors">
				{colors.map((color) => <ColorSwatch key={color.name} {...color} />)}
			</Specimen>
			<div className={styles.panels}>
				{panels.map((color) => (
					<Panel color={color} key={color}>
						<p className={styles.panel}>{color}</p>
					</Panel>
				))}
			</div>
		</>
	)
}

/**
 * @returns The examples
 */
function SpaceSamples() {
	return (
		<Specimen layout={SpecimenLayout.stack} title="Spacing">
			{spaces.map((space) => (
				<div className={styles.space} key={space}>
					<span>{space}</span>
					<div style={{ width: `var(--space-${space})` }} />
				</div>
			))}
		</Specimen>
	)
}

/**
 * @returns The examples
 */
function TypeSamples() {
	return (
		<Specimen layout={SpecimenLayout.stack} title="Type">
			<Heading level={3} size={HeadingSize.display}>Display</Heading>
			<Heading level={3} size={HeadingSize.title}>Page title</Heading>
			<Heading level={3} size={HeadingSize.section}>Section heading</Heading>
			<Heading level={3} size={HeadingSize.feature}>Feature heading</Heading>
			<Heading level={3} size={HeadingSize.card}>Card heading</Heading>
			<p className={styles.lead}>Lead text introduces a page.</p>
			<p>Body text is for everything else. Lines stop at 62 characters so they stay easy to read.</p>
			<p className={styles.small}>Small text is for details.</p>
		</Specimen>
	)
}
