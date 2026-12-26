// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Card } from "@/components/core/Card/Card"
import { Heading } from "@/components/core/Heading/Heading"
import { TextLink } from "@/components/core/TextLink/TextLink"
import type { HistoryEvent } from "@/shared/news"
import styles from "./HistoryCard.module.css"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Something that happened on this day in another year, with a link to read more.
 *
 * @param props - The event
 * @returns The section
 */
export function HistoryCard({ href, text, year }: HistoryEvent) {
	return (
		<section className={styles.section}>
			<Heading level={2} size="section">Today in history</Heading>
			<Card>
				<div className={styles.event}>
					<p className={styles.year}>{year}</p>
					<div>
						<p className={styles.text}>{text}</p>
						<TextLink href={href} isStandalone>Read more on Wikipedia</TextLink>
					</div>
				</div>
			</Card>
		</section>
	)
}
