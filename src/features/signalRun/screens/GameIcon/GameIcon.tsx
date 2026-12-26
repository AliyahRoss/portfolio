// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import styles from "./GameIcon.module.css"
import { IconName } from "./iconName"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const speaker = "M4 9v6h4l5 4V5L8 9z"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - Which icon
 * @returns The icon, in the color of the text around it
 */
export function GameIcon({ name }: { name: IconName }) {
	switch (name) {
		case IconName.bit:
			return (
				<svg aria-hidden="true" className={styles.bit} viewBox="0 0 3 5">
					<path d="M0 0h3v5H0zM1 1v3h1V1z" fillRule="evenodd" />
				</svg>
			)
		case IconName.heart:
			return (
				<svg aria-hidden="true" className={styles.heart} viewBox="0 0 7 6">
					<path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" />
				</svg>
			)
		case IconName.pause:
			return (
				<svg aria-hidden="true" className={styles.line} viewBox="0 0 24 24">
					<path d="M8 5v14M16 5v14" />
				</svg>
			)
		case IconName.soundOff:
			return (
				<svg aria-hidden="true" className={styles.line} viewBox="0 0 24 24">
					<path d={`${speaker}M17 9.5l5 5M22 9.5l-5 5`} />
				</svg>
			)
		case IconName.soundOn:
			return (
				<svg aria-hidden="true" className={styles.line} viewBox="0 0 24 24">
					<path d={`${speaker}M17 9a4 4 0 0 1 0 6`} />
				</svg>
			)
	}
}
