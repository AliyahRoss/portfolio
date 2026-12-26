// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Metadata } from "next"
import { SiteFooter } from "@/app/SiteFooter"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { contentID } from "@/shared/site/navigation"
import { ControlSamples } from "./ControlSamples"
import styles from "./page.module.css"
import { PictureSamples } from "./PictureSamples"
import { StyleSamples } from "./StyleSamples"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const metadata: Metadata = { title: "Design system" }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The page
 */
export default function DesignSystemPage() {
	return (
		<>
			<main className={styles.page} id={contentID}>
				<Heading level={1} size={HeadingSize.title}>Design system</Heading>

				<StyleSamples />
				<ControlSamples />
				<PictureSamples />
			</main>
			<SiteFooter sheet="Design system" />
		</>
	)
}
