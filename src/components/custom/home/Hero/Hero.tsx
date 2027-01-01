// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import styles from "./Hero.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type HeroProps = {
	children: ReactNode
	photo: ReactNode
	subtitle: string // Finishes the sentence that the title starts.
	title: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The title, the photo, and what goes under the title
 * @returns The hero
 */
export function Hero({ children, photo, subtitle, title }: HeroProps) {
	return (
		<div className={styles.hero}>
			<div className={styles.text}>
				<Heading level={1} size={HeadingSize.display}>
					<span className={styles.title}>{title}</span>
					{" "}
					<span className={styles.subtitle}>{subtitle}</span>
				</Heading>
				{children}
			</div>
			<div className={styles.photo}>{photo}</div>
		</div>
	)
}
