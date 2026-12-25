// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./NoiseFilter.module.css"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A sound before and after I take the noise out.
 *
 * @returns The drawing
 */
export function NoiseFilter() {
	const clean = drawWave(98, sound)
	const noisy = drawWave(32, (x) => sound(x) + 9 * Math.sin(x * 2.3) + 6 * Math.sin(x * 1.1 + 2))

	return (
		<Drawing height={124} label="A noisy sound wave above the same wave without noise">
			<polyline className={styles.noisy} points={noisy} />
			<polyline className={styles.clean} points={clean} />
		</Drawing>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Draws a sound wave across the whole drawing.
 *
 * @param middle - How far down it sits
 * @param height - How high the wave is at each point across
 * @returns The points of the line
 */
function drawWave(middle: number, height: (x: number) => number) {
	return Array.from({ length: 121 }, (_, index) => {
		const x = index * 3
		return `${x},${(middle + height(x)).toFixed(1)}`
	}).join(" ")
}

/**
 * The sound itself, without any noise.
 *
 * @param x - How far across
 * @returns How high the wave is
 */
function sound(x: number) {
	return 14 * Math.sin(x / 16)
}
