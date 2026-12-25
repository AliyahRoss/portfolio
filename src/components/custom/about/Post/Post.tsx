// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Heading } from "@/components/core/Heading/Heading"
import { Photo } from "@/components/core/Photo/Photo"
import styles from "./Post.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type PostProps = {
	children: ReactNode
	photos: readonly { alt: string, src?: string }[]
	title: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A post on the About page. One photo gets the full width, and several sit side by side as squares.
 *
 * @param props - The text, the photos and the title
 * @returns The post
 */
export function Post({ children, photos, title }: PostProps) {
	const ratio = photos.length > 1 ? "1" : "4 / 3"

	return (
		<article className={styles.post}>
			<div className={styles.photos} data-perch>
				{photos.map(({ alt, src }) => <Photo alt={alt} key={alt} ratio={ratio} sizes="760px" src={src} />)}
			</div>
			<Heading level={2} size="feature">{title}</Heading>
			{children}
		</article>
	)
}
