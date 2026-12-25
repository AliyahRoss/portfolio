// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Heading } from "@/components/core/Heading/Heading"
import { TextLink } from "@/components/core/TextLink/TextLink"
import styles from "./ProjectHeader.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ProjectHeaderProps = {
	name: string
	summary: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The top of a project's page: a way back to the list, the name and the summary.
 *
 * @param props - The project's name and summary
 * @returns The header
 */
export function ProjectHeader({ name, summary }: ProjectHeaderProps) {
	return (
		<div>
			<TextLink href="/projects" isStandalone>All projects</TextLink>
			<div className={styles.header}>
				<div className={styles.name}>
					<Heading level={1} size="title">{name}</Heading>
				</div>
				<p className={styles.summary}>{summary}</p>
			</div>
		</div>
	)
}
