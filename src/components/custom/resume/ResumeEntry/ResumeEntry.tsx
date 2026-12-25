// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { TextLink } from "@/components/core/TextLink/TextLink"
import styles from "./ResumeEntry.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ResumeEntryProps = {
	bullets?: readonly string[]
	detail: string
	link?: { href: string, label: string }
	name: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A project, degree or job on my résumé.
 *
 * @param props - The name, a line of detail, what I did, and a link
 * @returns The entry
 */
export function ResumeEntry({ bullets, detail, link, name }: ResumeEntryProps) {
	return (
		<div className={styles.entry}>
			<h4 className={styles.name}>{name}</h4>
			<p className={styles.detail}>{detail}</p>
			{bullets && (
				<ul className={styles.bullets}>
					{bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
				</ul>
			)}
			{link && <TextLink href={link.href} isStandalone>{link.label}</TextLink>}
		</div>
	)
}
