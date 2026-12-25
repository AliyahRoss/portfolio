// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Heading } from "@/components/core/Heading/Heading"
import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { site } from "@/shared/site"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The home page. A placeholder until the circuit board is built.
 *
 * @returns The page
 */
export default function HomePage() {
	return (
		<>
			<main className={styles.page} id="content">
				<Heading level={1} size="display">{site.name}</Heading>
				<p>{site.role}. This site is being built.</p>
			</main>
			<TitleBlock details={site} sheet="Home" />
		</>
	)
}
