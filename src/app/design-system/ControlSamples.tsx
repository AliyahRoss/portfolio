// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Button } from "@/components/core/Button/Button"
import { ButtonLink } from "@/components/core/Button/ButtonLink"
import { ButtonSize, ButtonVariant } from "@/components/core/Button/buttonLook"
import { Card } from "@/components/core/Card/Card"
import { CardPadding } from "@/components/core/Card/cardPadding"
import { Field } from "@/components/core/Field/Field"
import { TextLink } from "@/components/core/TextLink/TextLink"
import { DialogExample } from "@/components/custom/designSystem/DialogExample/DialogExample"
import { FilterExample } from "@/components/custom/designSystem/FilterExample/FilterExample"
import { Specimen } from "@/components/custom/designSystem/Specimen/Specimen"
import { SpecimenLayout } from "@/components/custom/designSystem/Specimen/specimenLayout"
import { site } from "@/shared/site/site"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The examples
 */
export function ControlSamples() {
	return (
		<>
			<ButtonSamples />
			<LinkSamples />
			<CardSamples />
			<FieldSamples />
			<Specimen title="Popup">
				<DialogExample />
			</Specimen>
		</>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The examples
 */
function ButtonSamples() {
	return (
		<Specimen title="Buttons">
			<Button>Primary</Button>
			<Button variant={ButtonVariant.secondary}>Secondary</Button>
			<Button size={ButtonSize.small}>Small primary</Button>
			<Button size={ButtonSize.small} variant={ButtonVariant.secondary}>Small secondary</Button>
			<Button aria-pressed size={ButtonSize.small} variant={ButtonVariant.tab}>Chosen tab</Button>
			<Button aria-pressed={false} size={ButtonSize.small} variant={ButtonVariant.tab}>Tab</Button>
			<Button size={ButtonSize.small} variant={ButtonVariant.text}>Text</Button>
			<Button disabled>Disabled</Button>
			<ButtonLink href="/">Link to home</ButtonLink>
		</Specimen>
	)
}

/**
 * @returns The examples
 */
function CardSamples() {
	return (
		<Specimen layout={SpecimenLayout.grid} title="Cards">
			<Card padding={CardPadding.small}>Small padding</Card>
			<Card>Medium padding</Card>
			<Card padding={CardPadding.large}>Large padding</Card>
		</Specimen>
	)
}

/**
 * @returns The examples
 */
function FieldSamples() {
	return (
		<Specimen layout={SpecimenLayout.stack} title="Fields">
			<Field autoComplete="off" label="Name" name="name" />
			<Field error="Enter an email address, like name@example.com." label="Email" name="email" type="email" />
			<Field hint="A few sentences is plenty." isMultiline label="Message" name="message" />
		</Specimen>
	)
}

/**
 * @returns The examples
 */
function LinkSamples() {
	return (
		<>
			<Specimen layout={SpecimenLayout.stack} title="Links">
				<p>A link <TextLink href="/">inside a sentence</TextLink> keeps the line height.</p>
				<TextLink href={site.github} isStandalone>A link on its own</TextLink>
			</Specimen>
			<Specimen title="Filter bar">
				<FilterExample />
			</Specimen>
		</>
	)
}
