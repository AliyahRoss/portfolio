// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import Image, { type StaticImageData } from "next/image"
import { BlockSides } from "@/components/core/BlockSides/BlockSides"
import { joinNames } from "@/shared/helpers/classNames"
import styles from "./Photo.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type PhotoProps = {
	alt: string
	isBlock?: boolean // Makes the photo look like a solid block that stands on the page.
	isFirstOnPage?: boolean
	position?: string
	quality?: number // How little it's compressed, up to 100. Each number has to be in next.config.ts.
	ratio: string
	sizes?: string
	src?: StaticImageData | string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * A photo cropped to a set shape. Without a photo, it holds the space and shows what goes there.
 *
 * @param props - The photo, its description and its shape
 * @returns The photo or its placeholder
 */
export function Photo({
	alt,
	isBlock = false,
	isFirstOnPage = false,
	position = "center",
	quality = 75,
	ratio,
	sizes = "100vw",
	src
}: PhotoProps) {
	const filling = src ? styles.frame : styles.placeholder
	const shape = isBlock ? undefined : styles.flat
	const photo = src && (
		<Image
			alt={alt}
			className={styles.image}
			fill
			preload={isFirstOnPage}
			quality={quality}
			sizes={sizes}
			src={src}
			style={{ objectPosition: position }}
		/>
	)

	return (
		<div className={styles.photo}>
			{isBlock && <BlockSides />}
			<div className={joinNames(shape, filling)} style={{ aspectRatio: ratio }}>
				{photo || alt}
			</div>
		</div>
	)
}
