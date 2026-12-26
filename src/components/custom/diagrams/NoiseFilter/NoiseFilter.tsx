// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./NoiseFilter.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** How loud each note is, from low to high: the noise, and the voice where there is one. */
const notes = [
	{ noise: 20 },
	{ noise: 21 },
	{ noise: 12, voice: 62 },
	{ noise: 16, voice: 74 },
	{ noise: 22 },
	{ noise: 19 },
	{ noise: 14, voice: 50 },
	{ noise: 12 },
	{ noise: 11 },
	{ noise: 18, voice: 30 },
	{ noise: 15 },
	{ noise: 13 },
	{ noise: 23 },
	{ noise: 18 },
	{ noise: 16 },
	{ noise: 19 }
]

const noteWidth = 9.9
const rightSide = 202

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A recording before and after I take the noise out: the sound wave above, and how loud each note is below.
 *
 * @returns The drawing
 */
export function NoiseFilter() {
	const label = "A noisy recording and its notes, next to the same recording after the noise is removed"
	const noisy = drawWave(0, (x) => 9 * Math.sin(x * 2.3) + 7 * Math.sin(x * 5.1 + 2) + 5 * Math.sin(x * 3.7))
	const voice = drawWave(0, () => 0)

	return (
		<Drawing height={226} label={label}>
			<text className={styles.title} x="0" y="14">What the mic hears</text>
			<text className={styles.title} x={rightSide} y="14">What’s left</text>
			<polyline className={styles.noisy} points={noisy} />
			<polyline className={styles.gap} points={voice} />
			<polyline className={styles.clean} points={voice} />
			<polyline className={styles.clean} points={drawWave(rightSide, () => 0)} />
			<path className={styles.arrow} d="M168 68 h24 M186 62 l6 6 l-6 6 M168 166 h24 M186 160 l6 6 l-6 6" />
			{notes.map(({ noise, voice: loudness = 0 }, index) => {
				const x = index * noteWidth
				return (
					<g key={x}>
						<rect className={styles.noise} height={noise} width="7" x={x} y={200 - noise} />
						<rect className={styles.removed} height={noise} width="7" x={rightSide + x} y={200 - noise} />
						<rect className={styles.voice} height={loudness} width="7" x={x} y={200 - loudness} />
						<rect className={styles.voice} height={loudness} width="7" x={rightSide + x} y={200 - loudness} />
					</g>
				)
			})}
			<path className={styles.line} d="M0 201 h157 M202 201 h157" />
			<text x="0" y="219">Low</text>
			<text textAnchor="end" x="157" y="219">High</text>
			<rect className={styles.voice} height="11" width="9" x={rightSide} y="209" />
			<text x="216" y="219">voice</text>
			<rect className={styles.removed} height="11" width="9" x="260" y="209" />
			<text x="274" y="219">noise, gone</text>
		</Drawing>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Draws the voice as a sound wave, with noise on top.
 *
 * @param left - Where it starts
 * @param noise - How much the noise moves the wave, at each point across
 * @returns The points of the line
 */
function drawWave(left: number, noise: (x: number) => number) {
	return Array.from({ length: 201 }, (_, index) => {
		const x = index * 0.79
		const voice = 19 * Math.sin(x * 0.12) + 10 * Math.sin(x * 0.24 + 0.6)
		return `${(left + x).toFixed(1)},${(68 - voice - noise(x)).toFixed(1)}`
	}).join(" ")
}
