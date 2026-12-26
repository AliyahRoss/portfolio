// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { TextLink } from "@/components/core/TextLink/TextLink"
import { Diagram } from "@/components/custom/diagrams/Diagram/Diagram"
import { PipelineExplorer } from "@/components/custom/diagrams/PipelineExplorer/PipelineExplorer"
import { Page } from "@/components/custom/layout/Page/Page"
import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { PhotoGrid } from "@/components/custom/projects/PhotoGrid/PhotoGrid"
import { ProjectDetails } from "@/components/custom/projects/ProjectDetails/ProjectDetails"
import { ProjectHeader } from "@/components/custom/projects/ProjectHeader/ProjectHeader"
import { ProjectSections } from "@/components/custom/projects/ProjectSections/ProjectSections"
import { SpecList } from "@/components/custom/projects/SpecList/SpecList"
import { findNextProject, findProject, projectsWithPages } from "@/content/projects/projects"
import type { Project } from "@/content/projects/projectType"
import { Board } from "@/features/board/Board"
import { site } from "@/shared/site"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Everything on this page depends on the project, so there's nothing to show before Next.js knows which one it is. */
export const instant = false

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Names the browser tab after the project.
 *
 * @param props - The page's address
 * @returns The page's details
 */
export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
	const project = findProject((await params).slug)
	if (!project) return {}
	return { title: project.name }
}

/**
 * Lists the project pages to build ahead of time.
 *
 * @returns The last part of each page's address
 */
export function generateStaticParams() {
	return projectsWithPages.map(({ slug }) => ({ slug }))
}

/**
 * The page for one project. Every project shares this design.
 *
 * @param props - The page's address
 * @returns The page
 */
export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
	const { slug } = await params
	const project = findProject(slug)
	if (!project || !project.details) notFound()

	const { boardText, photos, sections, specs } = project.details
	const board = boardText ? <Board>{boardText}</Board> : undefined
	const next = findNextProject(slug)
	const photoGrid = photos.length ? <PhotoGrid photos={photos} /> : undefined

	return (
		<>
			<Page>
				<ProjectHeader name={project.name} summary={project.summary} />
				<ProjectDetails
					board={board}
					color={project.color}
					drawing={pickDrawing(project)}
					photos={photoGrid}
					specs={<SpecList specs={specs} />}
				>
					<ProjectSections sections={sections} />
				</ProjectDetails>
				{next && (
					<p className={styles.next}>
						Next project: <TextLink href={`/projects/${next.slug}`} isStandalone>{next.name}</TextLink>
					</p>
				)}
			</Page>
			<TitleBlock details={site} sheet={project.name} />
		</>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Picks the drawing for a project's page. The processor gets one you can explore.
 *
 * @param project - The project
 * @returns The drawing
 */
function pickDrawing({ details, diagram }: Project) {
	if (details && details.pipelineNotes) return <PipelineExplorer notes={details.pipelineNotes} />
	if (diagram) return <div className={styles.drawing}><Diagram kind={diagram} /></div>
	return undefined
}
