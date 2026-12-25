// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Metadata } from "next"
import { Heading } from "@/components/core/Heading/Heading"
import { Page } from "@/components/custom/layout/Page/Page"
import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { ProjectList } from "@/components/custom/projects/ProjectList/ProjectList"
import { ProjectRow } from "@/components/custom/projects/ProjectRow/ProjectRow"
import { projects } from "@/content/projects/projects"
import { areas, type Project } from "@/content/projects/projectType"
import { site } from "@/shared/site"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
export const metadata: Metadata = { title: "Projects" }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The projects page: every project, with filters.
 *
 * @returns The page
 */
export default function ProjectsPage() {
	return (
		<>
			<Page>
				<ProjectList areas={areas} projects={projects.map(toListItem)}>
					<Heading level={1} size="title">Projects</Heading>
				</ProjectList>
			</Page>
			<TitleBlock details={site} sheet="Projects" />
		</>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Turns a project into a row for the list.
 *
 * @param project - The project
 * @returns The row, and what the filters need to know about it
 */
function toListItem({ areas, details, diagram, link, name, slug, summary, tools }: Project) {
	const href = details ? `/projects/${slug}` : undefined
	const text = { areas, name, summary, tools }
	return { areas, row: <ProjectRow diagram={diagram} href={href} link={link} {...text} />, slug }
}
