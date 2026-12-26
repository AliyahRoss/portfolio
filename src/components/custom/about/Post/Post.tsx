// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { Photo } from "@/components/core/Photo/Photo"
import type { CatName } from "@/shared/cats/catName"
import styles from "./Post.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type PostProps = {
	children: ReactNode
	isFirstOnPage?: boolean // The first photo can be seen right away, so it shouldn't wait to load.
	// A photo with an owner is that kitty's own place to sit.
	photos: readonly { alt: string, owner?: CatName, position?: string, src?: string }[]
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
				{photos.map(({ alt, owner, position, src }, index) => (
					<div data-owner={owner} key={alt}>
						<Photo
							alt={alt}
							isBlock
							isFirstOnPage={isFirstOnPage && index === 0}
							position={position}
							ratio={ratio}
							sizes="760px"
							src={src}
						/>
					</div>
				))}
			</div>
			<Heading level={2} size={HeadingSize.feature}>{title}</Heading>
			{children}
		</article>
	)
}
