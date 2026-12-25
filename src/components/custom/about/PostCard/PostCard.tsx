// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Card } from "@/components/core/Card/Card"
import { Heading } from "@/components/core/Heading/Heading"
import { Photo } from "@/components/core/Photo/Photo"
import styles from "./PostCard.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type PostCardProps = {
	children: ReactNode
	photos: readonly { alt: string, src?: string }[]
	title: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A post on the About page. One photo fills the card, and several sit side by side as squares.
 *
 * @param props - The text, the photos and the title
 * @returns The card
 */
export function PostCard({ children, photos, title }: PostCardProps) {
	const ratio = photos.length > 1 ? "1" : "4 / 3"

	return (
		<Card as="article" padding="small">
			<div className={styles.post}>
				<div className={styles.photos}>
					{photos.map(({ alt, src }) => <Photo alt={alt} key={alt} ratio={ratio} sizes="700px" src={src} />)}
				</div>
				<div className={styles.text}>
					<Heading level={2} size="card">{title}</Heading>
					{children}
				</div>
			</div>
		</Card>
	)
}
