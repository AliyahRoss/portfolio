// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Metadata } from "next"
import { SiteFooter } from "@/app/SiteFooter"
import { Heading } from "@/components/core/Heading/Heading"
import { TextLink } from "@/components/core/TextLink/TextLink"
import { Page } from "@/components/custom/layout/Page/Page"
import { ProjectCard } from "@/components/custom/projects/ProjectCard/ProjectCard"
import { ProjectList } from "@/components/custom/projects/ProjectList/ProjectList"
import { ProjectRow } from "@/components/custom/projects/ProjectRow/ProjectRow"
import { projects } from "@/content/projects/projects"
import { areas, type Project } from "@/content/projects/projectType"
import { Moth } from "@/features/easterEggs/Moth"
import { GitHubUpdates } from "@/features/live/GitHubUpdates"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
export const metadata: Metadata = { title: "Projects" }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The projects page: every project with a few words about it, and a filter.
 *
 * @returns The page
 */
export default function ProjectsPage() {
	return (
		<>
			<Page>
				<div className={styles.list}>
					<ProjectList areas={areas} projects={projects.map(toListItem)}>
						<Heading level={1} size="title">Projects</Heading>
					</ProjectList>
					<div className={styles.moth}><Moth /></div>
				</div>
				<GitHubUpdates />
			</Page>
			<SiteFooter sheet="Projects" />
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
function toListItem({ areas, color, details, diagram, link, name, slug, summary, tools }: Project) {
	const more = details ? { href: `/projects/${slug}`, label: "Read about it" } : link
	const href = more && more.href
	const row = (
		<ProjectRow card={<ProjectCard color={color} diagram={diagram} href={href} name={name} tools={tools} />}>
			<Heading level={3} size="card">{areas.join(" and ")}</Heading>
			<p>{summary}</p>
			{more && <TextLink href={more.href} isStandalone>{more.label}</TextLink>}
		</ProjectRow>
	)
	return { areas, row, slug }
}
