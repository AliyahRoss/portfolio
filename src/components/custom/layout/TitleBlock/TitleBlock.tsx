// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Heading } from "@/components/core/Heading/Heading"
import { TextLink } from "@/components/core/TextLink/TextLink"
import styles from "./TitleBlock.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type TitleBlockProps = {
	details: { email: string, github: string, linkedIn: string, location: string }
	sheet: string
	title?: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The bottom of every page: contact links in a box, like the title block in the corner of an engineering drawing.
 *
 * @param props - The contact details, the name of this page and the heading
 * @returns The footer
 */
export function TitleBlock({ details, sheet, title = "Get in touch" }: TitleBlockProps) {
	return (
		<footer className={styles.footer}>
			<div className={styles.block}>
				<div className={styles.contact}>
					<Heading level={2} size="section">{title}</Heading>
					<div className={styles.links}>
						<TextLink href={`mailto:${details.email}`} isStandalone>{details.email}</TextLink>
						<TextLink href={details.github} isStandalone>GitHub</TextLink>
						<TextLink href={details.linkedIn} isStandalone>LinkedIn</TextLink>
					</div>
				</div>
				<div className={styles.cells}>
					<p className={styles.cell}>Drawing: {sheet}</p>
					<p className={styles.cell}>{details.location}</p>
					<p className={styles.cell}>Cats not drawn to scale</p>
				</div>
			</div>
		</footer>
	)
}
