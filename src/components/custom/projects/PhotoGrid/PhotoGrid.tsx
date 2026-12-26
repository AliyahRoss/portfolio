// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { Photo } from "@/components/core/Photo/Photo"
import styles from "./PhotoGrid.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type PhotoGridProps = {
	photos: readonly { alt: string, src: string }[]
	title?: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The heading and the photos
 * @returns The grid
 */
export function PhotoGrid({ photos, title = "Photos" }: PhotoGridProps) {
	return (
		<section className={styles.photos}>
			<Heading level={2} size={HeadingSize.card}>{title}</Heading>
			<div className={styles.grid}>
				{photos.map(({ alt, src }) => <Photo alt={alt} key={src} ratio="4 / 3" sizes="400px" src={src} />)}
			</div>
		</section>
	)
}
