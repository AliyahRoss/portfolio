// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./RadioSchedule.module.css"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

enum TurnLook {
	all = "all", // The message to every radio.
	later = "later",
	now = "now"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The four radios, and the line from each one to the base.
const radios = [
	{ link: "M56 49 L146 82", name: "1", x: 34, y: 44 },
	{ link: "", name: "2", x: 326, y: 44 },
	{ link: "M56 123 L146 102", name: "3", x: 34, y: 128 },
	{ link: "M304 123 L214 102", name: "4", x: 326, y: 128 }
]
const sending = "2" // The radio whose turn it is.

const rounds = [4, 184] // Where each round starts.
const turnWidth = 34.4
const turns = ["All", "1", "2", "3", "4"] // Who sends in each round, in order.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type TurnProps = {
	name: string
	tone: string | undefined
	x: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Four radios and a base that share one channel. Each round starts with a message to all, then every radio gets a turn.
 *
 * @returns The drawing
 */
export function RadioSchedule() {
	const label = "Four radios share one channel with a base. Radio 2 is sending while the others stay quiet, and a time "
		+ "line shows whose turn is next."

	return (
		<Drawing height={230} label={label}>
			{radios.map(({ link, name, x, y }) => {
				const tone = name === sending ? styles.sending : styles.quiet
				return (
					<g className={tone} key={name}>
						<path className={styles.link} d={link} />
						<path className={styles.edge} d={`M${x} ${y - 15} v-12`} />
						<circle className={styles.tip} cx={x} cy={y - 29} r="2.6" />
						<rect className={styles.radio} height="30" rx="6" width="38" x={x - 19} y={y - 15} />
						<text className={styles.name} textAnchor="middle" x={x} y={y + 5}>{name}</text>
					</g>
				)
			})}
			<path className={styles.waves} d="M319 9 a9 9 0 0 0 0 12 M314 5 a16 16 0 0 0 0 20 M309 1 a23 23 0 0 0 0 28" />
			<path className={styles.waves} d="M301 50 L216 80 M225 72 l-10 9 l13 3" />
			<rect className={styles.base} height="50" rx="9" width="62" x="149" y="67" />
			<text className={styles.baseName} textAnchor="middle" x="180" y="91">Base</text>
			<text className={styles.baseText} textAnchor="middle" x="180" y="107">listens</text>
			{rounds.map((start, round) => turns.map((name, index) => {
				const isNow = round === 0 && name === sending
				const isBase = index === 0
				const look = pickLook(isNow, isBase)
				return <Turn key={`${start} ${name}`} name={name} tone={styles[look]} x={start + index * turnWidth} />
			}))}
			<path d="M90 174 l-5 -8 h10 z" />
			<text className={styles.name} x="101" y="171">now</text>
			<text x="4" y="224">One message to all, then each radio gets a turn.</text>
		</Drawing>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - Whose turn it is, its look and its place
 * @returns A box with the name
 */
function Turn({ name, tone, x }: TurnProps) {
	return (
		<g className={tone}>
			<rect height="26" rx="3" width={turnWidth - 2} x={x + 1} y="178" />
			<text className={styles.name} textAnchor="middle" x={x + turnWidth / 2} y="196">{name}</text>
		</g>
	)
}

/**
 * @param isNow - Whether it's happening now
 * @param isBase - Whether it's the message to all
 * @returns The look
 */
function pickLook(isNow: boolean, isBase: boolean) {
	if (isNow) return TurnLook.now
	if (isBase) return TurnLook.all
	return TurnLook.later
}
