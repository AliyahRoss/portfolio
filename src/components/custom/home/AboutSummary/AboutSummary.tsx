// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { ButtonLink } from "@/components/core/Button/ButtonLink"
import { Heading } from "@/components/core/Heading/Heading"
import styles from "./AboutSummary.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type AboutSummaryProps = {
	children: ReactNode
	photo: ReactNode
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A short introduction to me on the home page, which leads to the About page.
 *
 * @param props - The text and the photo
 * @returns The section
 */
export function AboutSummary({ children, photo }: AboutSummaryProps) {
	return (
		<section className={styles.summary}>
			<div className={styles.photo} data-perch>{photo}</div>
			<div className={styles.text}>
				<Heading level={2} size="section">About me</Heading>
				{children}
				<ButtonLink href="/about" variant="secondary">More about me</ButtonLink>
			</div>
		</section>
	)
}
