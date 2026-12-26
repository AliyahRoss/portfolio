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
	/** The first photo can be seen right away, so it shouldn't wait to load. */
	isFirstOnPage?: boolean
	/** A photo with an owner is that kitty's own place to sit. */
	photos: readonly { alt: string, owner?: string, src?: string }[]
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
export function Post({ children, isFirstOnPage = false, photos, title }: PostProps) {
	const ratio = photos.length > 1 ? "1" : "4 / 3"

	return (
		<article className={styles.post}>
			<div className={styles.photos}>
				{photos.map(({ alt, owner, src }, index) => (
					<div data-owner={owner} key={alt}>
						<Photo
							alt={alt}
							isBlock
							isFirstOnPage={isFirstOnPage && index === 0}
							ratio={ratio}
							sizes="760px"
							src={src}
						/>
					</div>
				))}
			</div>
			<Heading level={2} size="feature">{title}</Heading>
			{children}
		</article>
	)
}
