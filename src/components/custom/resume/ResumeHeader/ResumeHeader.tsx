// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Heading } from "@/components/core/Heading/Heading"
import { TextLink } from "@/components/core/TextLink/TextLink"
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
	const { email, github, linkedIn, location, name } = details
	return (
		<div className={styles.header}>
			<Heading level={2} size="section">{name}</Heading>
			<p className={styles.headline}>{headline}</p>
			<ul className={styles.contact}>
				<li>{location}</li>
				<li><TextLink href={`mailto:${email}`} isStandalone>{email}</TextLink></li>
				<li><TextLink href={github} isStandalone>{shorten(github)}</TextLink></li>
				<li><TextLink href={linkedIn} isStandalone>{shorten(linkedIn)}</TextLink></li>
			</ul>
		</div>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Shortens a web address, so it reads well on paper.
 *
 * @param address - The full address
 * @returns The address without its start and end
 */
function shorten(address: string) {
	return address.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")
}
