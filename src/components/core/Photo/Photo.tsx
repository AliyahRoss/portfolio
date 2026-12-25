// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import Image, { type StaticImageData } from "next/image"
import styles from "./Photo.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type PhotoProps = {
	alt: string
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
export function Photo({ alt, isFirstOnPage = false, position = "center", ratio, sizes = "100vw", src }: PhotoProps) {
	if (!src) return <div className={styles.placeholder} style={{ aspectRatio: ratio }}>{alt}</div>

	return (
		<div className={styles.frame} style={{ aspectRatio: ratio }}>
			<Image
				alt={alt}
				className={styles.image}
				fill
				preload={isFirstOnPage}
				sizes={sizes}
				src={src}
				style={{ objectPosition: position }}
			/>
		</div>
	)
}
