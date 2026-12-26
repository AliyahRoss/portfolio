// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Heading } from "@/components/core/Heading/Heading"
import { ContactLinks } from "@/components/custom/layout/ContactLinks/ContactLinks"
import styles from "./ResumeHeader.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ResumeHeaderProps = {
	details: { email: string, github: string, linkedIn: string, location: string, name: string }
	headline: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The top of my resume: who I am and how to reach me.
 *
 * @param props - My contact details and a one-line summary
 * @returns The header
 */
export function ResumeHeader({ details, headline }: ResumeHeaderProps) {
	return (
		<div className={styles.header}>
			<Heading level={2} size="section">{details.name}</Heading>
			<p>{headline}</p>
			<p>{details.location}</p>
			<ContactLinks details={details} />
		</div>
	)
}
