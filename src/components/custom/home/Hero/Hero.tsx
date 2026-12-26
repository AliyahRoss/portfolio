// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Heading } from "@/components/core/Heading/Heading"
import styles from "./Hero.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type HeroProps = {
	children: ReactNode
	photo: ReactNode
	/** Finishes the sentence that the title starts. */
	subtitle: string
	/** Starts with a C, which has room for a cat. */
	title: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The top of the home page: what I do on the left and my photo on the right.
 *
 * @param props - The title, the photo, and what goes under the title
 * @returns The hero
 */
export function Hero({ children, photo, subtitle, title }: HeroProps) {
	return (
		<div className={styles.hero}>
			<div className={styles.text}>
				<Heading level={1} size="display">
					<span className={styles.title}>
						{title}
						<span className={styles.nook} data-nook />
					</span>
					{" "}
					<span className={styles.subtitle}>{subtitle}</span>
				</Heading>
				{children}
			</div>
			<div className={styles.photo}>{photo}</div>
		</div>
	)
}
