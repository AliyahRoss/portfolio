// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { joinNames } from "@/shared/helpers/classNames"
import styles from "./Wiring.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type WiringProps = {
	children: ReactNode
	height: number
	isFluid?: boolean // Grows and shrinks with the space it's in.
	width: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * The drawing area for traces and vias. It's decoration, so screen readers skip it.
 *
 * @param props - The parts to draw and the size of the area, in pixels
 * @returns The drawing
 */
export function Wiring({ children, height, isFluid = false, width }: WiringProps) {
	return (
		<svg
			aria-hidden="true"
			className={joinNames(styles.wiring, isFluid && styles.fluid)}
			height={height}
			viewBox={`0 0 ${width} ${height}`}
			width={width}
		>
			{children}
		</svg>
	)
}
