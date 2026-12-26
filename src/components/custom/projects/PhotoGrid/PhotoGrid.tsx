// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { Photo } from "@/components/core/Photo/Photo"
import styles from "./PhotoGrid.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// How wide the photos get, so the browser picks the right file.
const itemSizes = "(max-width: 600px) 100vw, 440px"
const wideSizes = "(max-width: 1200px) 100vw, 1200px"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type GridPhotoProps = {
	alt: string
	caption: string
	isWide?: boolean
	ratio: string
	src: string
}

type PhotoGridProps = {
	photos: readonly GridPhotoProps[]
	title?: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Photos in their own shape, so nothing is cropped, each with a caption below it.
 *
 * @param props - The heading and the photos
 * @returns The grid
 */
export function PhotoGrid({ photos, title = "Photos" }: PhotoGridProps) {
	return (
		<section className={styles.photos}>
			<Heading level={2} size={HeadingSize.card}>{title}</Heading>
			<div className={styles.grid}>
				{photos.map((photo) => <GridPhoto key={photo.src} {...photo} />)}
			</div>
		</section>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The photo, its caption, and whether it takes a whole row
 * @returns The photo with its caption
 */
function GridPhoto({ alt, caption, isWide = false, ratio, src }: GridPhotoProps) {
	const shape = isWide ? styles.wide : styles.item
	const sizes = isWide ? wideSizes : itemSizes

	return (
		<figure className={shape}>
			<Photo alt={alt} ratio={ratio} sizes={sizes} src={src} />
			<figcaption className={styles.caption}>{caption}</figcaption>
		</figure>
	)
}
