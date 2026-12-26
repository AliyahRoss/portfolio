// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import Image, { type StaticImageData } from "next/image"
import { Ledge } from "@/components/core/Ledge/Ledge"
import { joinNames } from "@/shared/classNames"
import styles from "./Photo.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type PhotoProps = {
	alt: string
	/** Makes the photo look like a solid block that stands on the page. */
	isBlock?: boolean
	isFirstOnPage?: boolean
	position?: string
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
	ratio,
	sizes = "100vw",
	src
}: PhotoProps) {
	const filling = src ? styles.frame : styles.placeholder
	const shape = isBlock ? styles.block : styles.flat
	const photo = src && (
		<Image
			alt={alt}
			className={styles.image}
			fill
			preload={isFirstOnPage}
			sizes={sizes}
			src={src}
			style={{ objectPosition: position }}
		/>
	)

	return (
		<div className={styles.photo}>
			{isBlock && <Ledge />}
			<div className={joinNames(shape, filling)} style={{ aspectRatio: ratio }}>
				{photo || alt}
			</div>
		</div>
	)
}
