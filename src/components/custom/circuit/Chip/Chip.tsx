// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useId, type ReactNode } from "react"
import { MetalGradient } from "@/components/custom/circuit/MetalGradient/MetalGradient"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import { Via } from "@/components/custom/circuit/Via/Via"
import { chipPins, chipSize, chipTestPoints } from "./chipLayout"
import styles from "./Chip.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const quarterTurns = [0, 90, 180, 270]

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ChipProps = {
	children: ReactNode
	hasTestPoints?: boolean
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A square computer chip with metal pins on every side and something in the middle, like a photo.
 *
 * @param props - What goes in the middle, and whether to add test points on top
 * @returns The chip
 */
export function Chip({ children, hasTestPoints = false }: ChipProps) {
	const id = useId()
	const bodyID = `${id}-body`
	const pinID = `${id}-pin`

	return (
		<div className={styles.chip}>
			<svg aria-hidden="true" className={styles.drawing} viewBox={`0 0 ${chipSize} ${chipSize}`}>
				<defs>
					<MetalGradient id={pinID} kind="pin" />
					<linearGradient id={bodyID} x1="0" x2="1" y1="0" y2="1">
						<stop className={styles.high} offset="0" />
						<stop className={styles.low} offset="1" />
					</linearGradient>
				</defs>
				{hasTestPoints && chipTestPoints.map(({ x, y }) => (
					<g key={x}>
						<Trace points={[[x, 6], [x, y + 6]]} />
						<Via x={x} y={y} />
					</g>
				))}
				{quarterTurns.map((angle) => (
					<g key={angle} transform={`rotate(${angle} ${chipSize / 2} ${chipSize / 2})`}>
						{chipPins.map((x) => (
							<g key={x}>
								<rect className={styles.solder} height="14" rx="4" width="11" x={x - 5.5} y="0" />
								<rect fill={`url(#${pinID})`} height="24" rx="3" width="7" x={x - 3.5} y="2" />
							</g>
						))}
					</g>
				))}
				<rect className={styles.shadow} height="298" rx="16" width="298" x="21" y="25" />
				<rect
					className={styles.body}
					data-perch
					fill={`url(#${bodyID})`}
					height="298"
					rx="14"
					width="298"
					x="21"
					y="21"
				/>
				<rect className={styles.window} height="264" rx="10" width="264" x="38" y="38" />
				<circle className={styles.dot} cx="33" cy="33" r="3.6" />
			</svg>
			<div className={styles.content}>{children}</div>
		</div>
	)
}
