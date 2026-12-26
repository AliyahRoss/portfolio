// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { CSSProperties } from "react"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { Photo } from "@/components/core/Photo/Photo"
import { TextLink } from "@/components/core/TextLink/TextLink"
import styles from "./PhotoGrid.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const quality = 90 // These photos have small details, like signals and labels, so they're compressed less than others.

// How wide the photos get, so the browser picks the right file.
const itemSizes = "(max-width: 600px) 100vw, 560px"
const wideSizes = "(max-width: 1200px) 100vw, 1200px"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type GridPhotoProps = {
	alt: string
	caption: string
	isWide?: boolean
	link?: { href: string, label: string }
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
 * @param props - The photo, its caption, a link to go with it, and whether it takes a whole row
 * @returns The photo with its caption
 */
function GridPhoto({ alt, caption, isWide = false, link, ratio, src }: GridPhotoProps) {
	const shape = isWide ? styles.wide : styles.item
	const sizes = isWide ? wideSizes : itemSizes

	return (
		<figure className={shape} style={{ "--shape": `(${ratio})` } as CSSProperties}>
			<Photo alt={alt} quality={quality} ratio={ratio} sizes={sizes} src={src} />
			<figcaption className={styles.caption}>
				{caption}
				{link && <>{" "}<TextLink href={link.href}>{link.label}</TextLink></>}
			</figcaption>
		</figure>
	)
}
