// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { TextLink } from "@/components/core/TextLink/TextLink"
import styles from "./ResumeEntry.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ResumeEntryProps = {
	/** What goes on the right: a date, or the tools I used. */
	aside?: string
	bullets?: readonly string[]
	detail?: string
	link?: { href: string, label: string }
	name: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A project, degree or job on my resume.
 *
 * @param props - The name, what goes beside it, a line of detail, what I did, and a link
 * @returns The entry
 */
export function ResumeEntry({ aside, bullets, detail, link, name }: ResumeEntryProps) {
	return (
		<div className={styles.entry}>
			<div className={styles.top}>
				<h4 className={styles.name}>{name}</h4>
				{aside && <p className={styles.aside}>{aside}</p>}
			</div>
			{detail && <p className={styles.detail}>{detail}</p>}
			{bullets && (
				<ul className={styles.bullets}>
					{bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
				</ul>
			)}
			{link && <TextLink href={link.href} isStandalone>{link.label}</TextLink>}
		</div>
	)
}
