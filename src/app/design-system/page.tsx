// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Metadata } from "next"
import { Button } from "@/components/core/Button/Button"
import { ButtonLink } from "@/components/core/Button/ButtonLink"
import { Card } from "@/components/core/Card/Card"
import { Field } from "@/components/core/Field/Field"
import { Heading } from "@/components/core/Heading/Heading"
import { Photo } from "@/components/core/Photo/Photo"
import { TextLink } from "@/components/core/TextLink/TextLink"
import { Bus } from "@/components/custom/circuit/Bus/Bus"
import { Chip } from "@/components/custom/circuit/Chip/Chip"
import { Plug } from "@/components/custom/circuit/Plug/Plug"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import { Via } from "@/components/custom/circuit/Via/Via"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import { Diagram } from "@/components/custom/diagrams/Diagram/Diagram"
import { ColorSwatch } from "@/components/custom/designSystem/ColorSwatch/ColorSwatch"
import { FilterExample } from "@/components/custom/designSystem/FilterExample/FilterExample"
import { Specimen } from "@/components/custom/designSystem/Specimen/Specimen"
import { ToastExample } from "@/components/custom/designSystem/ToastExample/ToastExample"
import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { PhotoGrid } from "@/components/custom/projects/PhotoGrid/PhotoGrid"
import { photos } from "@/content/photos"
import { site } from "@/shared/site"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const circuitColors = [
	{ name: "chip", use: "Connector bodies" },
	{ name: "chip-high", use: "Lit corner of the chip" },
	{ name: "chip-low", use: "Dark corner of the chip" },
	{ name: "chip-rim", use: "Edges of chips and connectors" },
	{ name: "metal", use: "Pins and contacts" },
	{ name: "metal-dark", use: "Shaded side of metal" },
	{ name: "metal-light", use: "Shine on metal" },
	{ name: "signal", use: "Second color in drawings" },
	{ name: "solder", use: "Pads under the pins" },
	{ name: "tint", use: "Boxes in drawings" },
	{ name: "trace", use: "Lines between parts" },
	{ name: "trace-active", use: "Lines being pointed at" }
]

const colors = [
	{ name: "page", use: "Page background" },
	{ name: "card", use: "Card background" },
	{ name: "text", use: "Body text" },
	{ name: "text-muted", use: "Details and hints" },
	{ name: "heading", use: "Headings and errors" },
	{ name: "accent", use: "Focus and link hover" },
	{ name: "action", use: "Main buttons" },
	{ name: "action-text", use: "Text on main buttons" },
	{ name: "edge", use: "Card and button borders" },
	{ name: "field-edge", use: "Text box borders" },
	{ name: "divider", use: "Lines inside cards" }
]

export const metadata: Metadata = { title: "Design system" }

const spaces = [1, 2, 3, 4, 5, 6, 7, 8, 9]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Shows every color, text size, core component and circuit part in one place.
 *
 * @returns The page
 */
export default function DesignSystemPage() {
	return (
		<>
			<main className={styles.page} id="content">
				<Heading level={1} size="title">Design system</Heading>

				<Specimen layout="grid" title="Colors">
					{colors.map((color) => <ColorSwatch key={color.name} {...color} />)}
				</Specimen>
				<Specimen layout="grid" title="Circuit colors">
					{circuitColors.map((color) => <ColorSwatch key={color.name} {...color} />)}
				</Specimen>
				<Specimen layout="stack" title="Type">
					<Heading level={3} size="display">Display</Heading>
					<Heading level={3} size="title">Page title</Heading>
					<Heading level={3} size="section">Section heading</Heading>
					<Heading level={3} size="card">Card heading</Heading>
					<p className={styles.lead}>Lead text introduces a page.</p>
					<p>Body text is for everything else. Lines stop at 62 characters so they stay easy to read.</p>
					<p className={styles.small}>Small text is for details.</p>
				</Specimen>
				<Specimen layout="stack" title="Spacing">
					{spaces.map((space) => (
						<div className={styles.space} key={space}>
							<span>{space}</span>
							<div style={{ width: `var(--space-${space})` }} />
						</div>
					))}
				</Specimen>
				<Specimen title="Buttons">
					<Button>Primary</Button>
					<Button variant="secondary">Secondary</Button>
					<Button size="small">Small primary</Button>
					<Button size="small" variant="secondary">Small secondary</Button>
					<Button size="small" variant="text">Text</Button>
					<Button disabled>Disabled</Button>
					<ButtonLink href="/">Link to home</ButtonLink>
				</Specimen>
				<Specimen layout="stack" title="Links">
					<p>A link <TextLink href="/">inside a sentence</TextLink> keeps the line height.</p>
					<TextLink href={site.github} isStandalone>A link on its own</TextLink>
				</Specimen>
				<Specimen title="Filter bar">
					<FilterExample />
				</Specimen>
				<Specimen layout="grid" title="Cards">
					<Card padding="small">Small padding</Card>
					<Card>Medium padding</Card>
					<Card padding="large">Large padding</Card>
				</Specimen>
				<Specimen layout="stack" title="Fields">
					<Field autoComplete="off" label="Name" name="name" />
					<Field error="Enter an email address, like name@example.com." label="Email" name="email" type="email" />
					<Field hint="A few sentences is plenty." isMultiline label="Message" name="message" />
				</Specimen>
				<Specimen layout="grid" title="Photos">
					<Photo {...photos.graduationDiploma} ratio="3 / 2" sizes="400px" />
					<Photo {...photos.graduationCap} ratio="4 / 5" sizes="400px" />
					<Photo alt="A photo that isn’t ready yet" ratio="1" />
				</Specimen>
				<Specimen title="Toast">
					<ToastExample />
				</Specimen>
				<Card>
					<PhotoGrid photos={[photos.graduationDiploma]} title="Photo grid" />
				</Card>
				<Specimen title="Chip">
					<Chip>
						<Photo {...photos.portrait} position="50% 12%" ratio="1" sizes="340px" />
					</Chip>
				</Specimen>
				<Specimen layout="grid" title="Drawings">
					<Diagram kind="pipeline" />
					<Diagram kind="i2cTiming" />
					<Diagram kind="taskTimeline" />
					<Diagram kind="radioSchedule" />
				</Specimen>
				<Specimen title="Traces, vias and plugs">
					<Wiring height={150} width={270}>
						<Trace points={[[8, 20], [120, 20], [120, 40], [256, 40]]} />
						<Trace points={[[8, 60], [100, 60], [100, 64], [256, 64]]} />
						<Trace isActive points={[[8, 100], [140, 100], [140, 88], [256, 88]]} />
						<Trace points={[[8, 140], [170, 140], [170, 112], [256, 112]]} />
						<Via x={8} y={20} />
						<Via x={8} y={60} />
						<Via x={8} y={100} />
						<Via x={8} y={140} />
						<Plug center={256} contacts={[40, 64, 88, 112]} isUpright />
					</Wiring>
				</Specimen>
				<Specimen layout="stack" title="Buses between cards">
					<div className={styles.across}>
						<Card>One card</Card>
						<Bus count={4} direction="across" length={90} />
						<Card>Another card</Card>
					</div>
					<div className={styles.down}>
						<Card>One card</Card>
						<Bus count={6} direction="down" length={112} />
						<Card>Another card</Card>
					</div>
				</Specimen>
			</main>
			<TitleBlock details={site} sheet="Design system" />
		</>
	)
}
