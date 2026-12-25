// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Heading } from "@/components/core/Heading/Heading"
import { TextLink } from "@/components/core/TextLink/TextLink"
import styles from "./ProjectGrid.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ProjectGridProps = {
	children: ReactNode
	/** What goes under the cards. */
	more: ReactNode
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The projects on the home page: large cards, then a short list of the rest.
 *
 * @param props - The cards and the list
 * @returns The section
 */
export function ProjectGrid({ children, more }: ProjectGridProps) {
	return (
		<section>
			<div className={styles.top}>
				<Heading level={2} size="section">Projects</Heading>
				<TextLink href="/projects" isStandalone>See all projects</TextLink>
			</div>
			<div className={styles.cards}>{children}</div>
			{more}
		</section>
	)
}
