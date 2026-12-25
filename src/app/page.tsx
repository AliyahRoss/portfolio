// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { ButtonLink } from "@/components/core/Button/ButtonLink"
import { Heading } from "@/components/core/Heading/Heading"
import { Photo } from "@/components/core/Photo/Photo"
import { AboutSummary } from "@/components/custom/home/AboutSummary/AboutSummary"
import { CircuitBoard } from "@/components/custom/home/CircuitBoard/CircuitBoard"
import { SmallProjects } from "@/components/custom/home/SmallProjects/SmallProjects"
import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { photos } from "@/content/photos"
import { catText } from "@/content/placeholder"
import { projects } from "@/content/projects/projects"
import { Board } from "@/features/board/Board"
import { site } from "@/shared/site"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const mainProjects = projects.slice(0, 4)
const smallProjects = projects.slice(4, 8)

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The home page: my name, and a circuit board that leads to my projects.
 *
 * @returns The page
 */
export default function HomePage() {
	return (
		<>
			<main className={styles.page} id="content">
				<Heading level={1} size="display">{site.name}</Heading>
				<div className={styles.projects}>
					<CircuitBoard
						model={<Board />}
						photo={<Photo {...photos.portrait} isFirstOnPage position="50% 12%" ratio="1" sizes="340px" />}
						projects={mainProjects}
					>
						<div className={styles.introduction}>
							<p className={styles.lead}>{site.description}</p>
							<ButtonLink href="/resume">Read my résumé</ButtonLink>
						</div>
					</CircuitBoard>
					<SmallProjects projects={smallProjects} />
				</div>
				<AboutSummary photo={<Photo {...photos.graduationDiploma} ratio="4 / 3" sizes="380px" />}>
					<p>{catText(5)}</p>
				</AboutSummary>
			</main>
			<TitleBlock details={site} sheet="Home" />
		</>
	)
}
