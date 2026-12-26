// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { SiteFooter } from "@/app/SiteFooter"
import { ButtonLink } from "@/components/core/Button/ButtonLink"
import { Photo } from "@/components/core/Photo/Photo"
import { PhotoChip } from "@/components/custom/circuit/PhotoChip/PhotoChip"
import { AboutSummary } from "@/components/custom/home/AboutSummary/AboutSummary"
import { Hero } from "@/components/custom/home/Hero/Hero"
import { ProjectGrid } from "@/components/custom/home/ProjectGrid/ProjectGrid"
import { ProjectIndex } from "@/components/custom/home/ProjectIndex/ProjectIndex"
import { ProjectCard } from "@/components/custom/projects/ProjectCard/ProjectCard"
import { photos } from "@/content/photos"
import { catText } from "@/content/placeholder"
import { projects, projectsWithPages } from "@/content/projects/projects"
import { TestPoint } from "@/features/easterEggs/TestPoint"
import { site } from "@/shared/site"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const smallProjects = projects.filter(({ details }) => !details)

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The home page: what I do, my photo, my projects and a few words about me.
 *
 * @returns The page
 */
export default function HomePage() {
	const portrait = (
		<PhotoChip {...photos.portrait} sizes="(max-width: 800px) 100vw, 26vw">
			<TestPoint number={1} />
			<TestPoint number={2} />
		</PhotoChip>
	)

	return (
		<>
			<main className={styles.page} id="content">
				<div>
					<Hero photo={portrait} subtitle={site.studies} title={site.role}>
						<p className={styles.lead}>I focus on {site.focus}.</p>
						<div className={styles.actions}>
							<ButtonLink href="/resume">Read my résumé</ButtonLink>
							<ButtonLink href="/projects" variant="secondary">See my projects</ButtonLink>
						</div>
					</Hero>
					<ProjectGrid more={<ProjectIndex projects={smallProjects} />}>
						{projectsWithPages.map(({ acronym, color, diagram, name, slug, tools }) => (
							<ProjectCard
								acronym={acronym}
								color={color}
								diagram={diagram}
								href={`/projects/${slug}`}
								key={slug}
								name={name}
								tools={tools}
							/>
						))}
					</ProjectGrid>
				</div>
				<AboutSummary photo={<Photo {...photos.graduationDiploma} isBlock ratio="4 / 3" sizes="(max-width: 900px) 100vw, 560px" />}>
					<p>{catText(5)}</p>
				</AboutSummary>
			</main>
			<SiteFooter sheet="Home" />
		</>
	)
}
