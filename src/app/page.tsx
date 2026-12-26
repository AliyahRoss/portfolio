// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { SiteFooter } from "./SiteFooter"
import { ButtonLink } from "@/components/core/Button/ButtonLink"
import { ButtonVariant } from "@/components/core/Button/buttonLook"
import { Photo } from "@/components/core/Photo/Photo"
import { PhotoChip } from "@/components/custom/circuit/PhotoChip/PhotoChip"
import { AboutSummary } from "@/components/custom/home/AboutSummary/AboutSummary"
import { Hero } from "@/components/custom/home/Hero/Hero"
import { ProjectGrid } from "@/components/custom/home/ProjectGrid/ProjectGrid"
import { ProjectIndex } from "@/components/custom/home/ProjectIndex/ProjectIndex"
import { ProjectCard } from "@/components/custom/projects/ProjectCard/ProjectCard"
import { photos } from "@/content/photos"
import { mainProjects, projectAddress, projects } from "@/content/projects/projects"
import { TestPoint } from "@/features/easterEggs/TestPoint/TestPoint"
import { contentID } from "@/shared/site/navigation"
import { site } from "@/shared/site/site"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const smallProjects = projects
	.filter((project) => !mainProjects.includes(project))
	.map(({ name, slug, tools }) => ({ href: projectAddress(slug), name, tools }))

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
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
			<main className={styles.page} id={contentID}>
				<div>
					<Hero photo={portrait} subtitle={site.studies} title={site.role}>
						<p className={styles.lead}>I focus on {site.focus}.</p>
						<div className={styles.actions}>
							<ButtonLink href="/resume">Read my resume</ButtonLink>
							<ButtonLink href="/projects" variant={ButtonVariant.secondary}>See my projects</ButtonLink>
						</div>
					</Hero>
					<HomeProjects />
				</div>
				<AboutSummary photo={<Photo {...photos.graduationDiploma} isBlock ratio="4 / 3" sizes="(max-width: 900px) 100vw, 560px" />}>
					<p>
						I’m Aliyah, a computer engineer who likes working close to the hardware. I design digital
						logic for FPGAs, write the firmware that runs alongside it, and test both until I know what
						they’re really doing. I graduated from the University of Texas at Arlington in 2026 with a
						minor in History, and I’m as curious about how things came to be as I am about how they
						work. At home I have three kitties: Kaneki, Lady and Muffin.
					</p>
				</AboutSummary>
			</main>
			<SiteFooter sheet="Home" />
		</>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The section
 */
function HomeProjects() {
	return (
		<ProjectGrid more={<ProjectIndex projects={smallProjects} />}>
			{mainProjects.map(({ acronym, color, diagram, name, slug, tools }) => (
				<ProjectCard
					acronym={acronym}
					color={color}
					diagram={diagram}
					href={projectAddress(slug)}
					key={slug}
					name={name}
					tools={tools}
				/>
			))}
		</ProjectGrid>
	)
}
