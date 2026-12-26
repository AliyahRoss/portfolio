// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { ButtonLink } from "@/components/core/Button/ButtonLink"
import { ButtonVariant } from "@/components/core/Button/buttonLook"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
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
 * @param props - The text and the photo
 * @returns The section
 */
export function AboutSummary({ children, photo }: AboutSummaryProps) {
	return (
		<section className={styles.summary}>
			<div>{photo}</div>
			<div className={styles.text}>
				<Heading level={2} size={HeadingSize.section}>About me</Heading>
				{children}
				<ButtonLink href="/about" variant={ButtonVariant.secondary}>More about me</ButtonLink>
			</div>
		</section>
	)
}
