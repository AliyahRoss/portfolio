// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import Image from "next/image"
import type { ReactNode } from "react"
import { Trace, type Point } from "@/components/custom/circuit/Trace/Trace"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import styles from "./PhotoChip.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The size of the picture. Everything below is measured in its pixels. */
const picture = { height: 1217, width: 1330 }

const firstLeg = 198
const legGap = 49.14
const turn = 140

/** One trace for each of the legs in the middle. They turn at 45 degrees and stay evenly spaced. */
const traces = Array.from({ length: 9 }, (_, index): readonly Point[] => {
	const start = firstLeg + (index + 5) * legGap
	const bend = 70 + index * legGap * Math.tan(Math.PI / 8)
	return [[start, 0], [start, bend], [start - turn, bend + turn], [start - turn, picture.height]]
})

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type PhotoChipProps = {
	alt: string
	/** Something small on the board, beside the traces. */
	children?: ReactNode
	sizes: string
	src: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * My photo set into a ceramic computer chip, with traces that leave its gold legs and lead down the page. The traces
 * are as tall as the space that the page leaves below it.
 *
 * @param props - The picture, its description, how wide it is on each screen, and what goes beside the traces
 * @returns The chip
 */
export function PhotoChip({ alt, children, sizes, src }: PhotoChipProps) {
	return (
		<div className={styles.chip}>
			<div className={styles.traces}>
				<Wiring height={picture.height} isFluid width={picture.width}>
					{traces.map((points) => <Trace key={String(points[0])} points={points} />)}
				</Wiring>
			</div>
			<Image
				{...picture}
				alt={alt}
				className={styles.picture}
				data-see-through
				preload
				sizes={sizes}
				src={src}
			/>
			<div className={styles.edge} data-perch />
			<div className={styles.extras}>{children}</div>
		</div>
	)
}
