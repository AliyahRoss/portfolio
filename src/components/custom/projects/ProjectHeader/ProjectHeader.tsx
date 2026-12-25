// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { TextLink } from "@/components/core/TextLink/TextLink"
import { PageHeader } from "@/components/custom/layout/PageHeader/PageHeader"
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
		<div className={styles.header}>
			<TextLink href="/projects" isStandalone>All projects</TextLink>
			<PageHeader title={name}>
				<p>{summary}</p>
			</PageHeader>
		</div>
	)
}
