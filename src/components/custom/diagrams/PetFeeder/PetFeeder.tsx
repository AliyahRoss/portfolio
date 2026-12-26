// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./PetFeeder.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The food in the wheel and on its way down, and then the food in the bowl.
const portion = [
	[233, 158],
	[240, 168],
	[231, 176],
	[242, 183],
	[236, 151],
	[230, 105],
	[240, 102],
	[237, 110],
	[249, 107],
	[255, 114],
	[246, 115],
	[255, 125],
	[249, 133],
	[246, 126],

	[199, 203],
	[206, 201],
	[214, 199],
	[221, 198],
	[229, 197],
	[236, 197],
	[243, 197],
	[251, 198],
	[258, 199],
	[266, 201],
	[273, 203]
] as const

// The space between the pieces in the container, and how far down the first row is.
const supply = { across: 9.5, down: 8.2, top: 36 }

// The food in the container, in rows that get shorter toward the bottom.
const supplyRows = [
	{ count: 10, left: 193 },
	{ count: 10, left: 193 },
	{ count: 10, left: 193 },
	{ count: 9, left: 198 },
	{ count: 8, left: 202 },
	{ count: 7, left: 207 },
	{ count: 5, left: 217 },
	{ count: 4, left: 221 }
]

const vanes = [30, 90, 150, 210, 270, 330] // The angles of the wheel's blades, in degrees.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type KibbleProps = {
	x: number
	y: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * A look inside my pet feeder: a motor turns a wheel, and a beam of light checks that food really fell into the bowl.
 *
 * @returns The drawing
 */
export function PetFeeder() {
	const label = "A look inside the pet feeder. The controller turns a wheel, and a beam of light checks that food "
		+ "fell into the bowl. If nothing fell, the wheel backs up and tries again."

	return (
		<Drawing height={230} label={label}>
			<path className={styles.legs} d="M9 46 H71 M9 53 H71 M9 60 H71 M9 67 H71 M9 74 H71" />
			<rect className={styles.chip} height="40" rx="4" width="52" x="14" y="40" />
			<text className={styles.name} textAnchor="middle" x="40" y="65">STM32</text>
			<path className={styles.signal} d="M76 60 H156 V121 H200 M194 116 l6 5 l-6 5" />
			<rect height="8" rx="4" width="116" x="178" y="8" />
			{supplyRows.map(({ count, left }, row) => Array.from({ length: count }, (_, index) => (
				<Kibble key={`${row} ${index}`} x={left + index * supply.across} y={supply.top + row * supply.down} />
			)))}
			<path className={styles.part} d="M184 18 V54 L217 102 M288 18 V54 L255 102 M222 146 V160 M250 146 V160" />
			<circle className={styles.wheel} cx="236" cy="120" r="28" />
			{portion.map(([x, y]) => <Kibble key={`${x} ${y}`} x={x} y={y} />)}
			{vanes.map((angle) => (
				<path className={styles.part} d="M236 120 h25" key={angle} transform={`rotate(${angle} 236 120)`} />
			))}
			<circle cx="236" cy="120" r="5" />
			<path className={styles.signal} d="M270 101 a39 39 0 0 1 0 38 M279 133 l-9 7 l-2 -11" />
			<path className={styles.beam} d="M216 169 H256" />
			<path className={styles.sensor} d="M206 162 h10 v14 h-10 z M256 162 h10 v14 h-10 z" />
			<path className={styles.signal} d="M202 169 H40 V86 M35 92 l5 -6 l5 6" />
			<path className={styles.bowl} d="M184 202 H288 L278 224 H194 Z" />
			<text className={styles.name} x="0" y="26">1. The motor turns</text>
			<text className={styles.name} x="50" y="160">2. A beam checks</text>
			<text className={styles.name} x="0" y="198">3. Nothing fell?</text>
			<text className={styles.name} x="14" y="215">Back up, try again</text>
		</Drawing>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * One piece of food. Its place decides how it lies, so no two look the same.
 *
 * @param props - The place of its middle
 * @returns The piece
 */
function Kibble({ x, y }: KibbleProps) {
	const angle = (x * 37 + y * 53) % 180
	return <ellipse className={styles.kibble} rx="4.2" ry="3.3" transform={`translate(${x} ${y}) rotate(${angle})`} />
}
