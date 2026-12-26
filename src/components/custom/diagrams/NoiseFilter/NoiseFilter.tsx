// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./NoiseFilter.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const keptNotes = 10 // How many of the notes the filter keeps, counted from the lowest.
// How loud each note is, from low to high. The last ones are the noise.
const notes = [24, 38, 62, 74, 58, 66, 42, 30, 20, 10, 26, 34, 30, 38, 28, 33]
const noteWidth = 9.9 // From one note to the next.

const floor = 200 // The bottom of the notes.
const rightSide = 202 // Where the recording after the filter starts.
const limit = rightSide + keptNotes * noteWidth - 1.5 // The line between what stays and what goes.

// The recordings: how high their middle is, how many points they have, and how far apart those are.
const wave = { gap: 0.79, middle: 68, points: 201 }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * A recording before and after my filter: the sound wave above, and how loud each note is below. Everything above 2 kHz
 * goes.
 *
 * @returns The drawing
 */
export function NoiseFilter() {
	const label = "A noisy recording and its notes, next to the same recording after the filter removes the high ones"
	const noisy = drawWave(0, (x) => 9 * Math.sin(x * 2.3) + 7 * Math.sin(x * 5.1 + 2) + 5 * Math.sin(x * 3.7))
	const clean = drawWave(0, () => 0)

	return (
		<Drawing height={226} label={label}>
			<text className={styles.title} x="0" y="14">Before</text>
			<text className={styles.title} x={rightSide} y="14">After</text>
			<polyline className={styles.noisy} points={noisy} />
			<polyline className={styles.gap} points={clean} />
			<polyline className={styles.clean} points={clean} />
			<polyline className={styles.clean} points={drawWave(rightSide, () => 0)} />
			<path className={styles.arrow} d="M168 68 h24 M186 62 l6 6 l-6 6 M168 166 h24 M186 160 l6 6 l-6 6" />
			{notes.map((loudness, index) => {
				const isKept = index < keptNotes
				const before = isKept ? styles.kept : styles.noise
				const after = isKept ? styles.kept : styles.removed
				const x = index * noteWidth
				const y = floor - loudness
				return (
					<g key={x}>
						<rect className={before} height={loudness} width="7" x={x} y={y} />
						<rect className={after} height={loudness} width="7" x={rightSide + x} y={y} />
					</g>
				)
			})}
			<path className={styles.limit} d={`M${limit} 120 v81`} />
			<text textAnchor="middle" x={limit} y="115">2 kHz</text>
			<path className={styles.line} d="M0 201 h157 M202 201 h157" />
			<text x="0" y="219">Low</text>
			<text textAnchor="end" x="157" y="219">High</text>
			<rect className={styles.kept} height="11" width="9" x={rightSide} y="209" />
			<text x="216" y="219">kept</text>
			<rect className={styles.removed} height="11" width="9" x="260" y="209" />
			<text x="274" y="219">noise, gone</text>
		</Drawing>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param left - Where it starts
 * @param noise - How much the noise moves the wave, at each point across
 * @returns The points of the line
 */
function drawWave(left: number, noise: (x: number) => number) {
	return Array.from({ length: wave.points }, (_, index) => {
		const x = index * wave.gap
		const sound = 19 * Math.sin(x * 0.12) + 10 * Math.sin(x * 0.24 + 0.6)
		return `${(left + x).toFixed(1)},${(wave.middle - sound - noise(x)).toFixed(1)}`
	}).join(" ")
}
