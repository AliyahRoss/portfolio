// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./Pipeline.module.css"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

enum StageLook {
	busy = "busy", // It works in the cycle that the drawing points out.
	plain = "plain",
	shared = "shared" // It gives or gets a result early.
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const busyCycle = 4 // The cycle in which every stage has work to do, counted from 0.
const cycles = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const instructions = ["add x5,x1,x2", "sub x6,x5,x3", "and x7,x1,x4", "or x8,x2,x3", "xor x9,x3,x4"]
const stages = ["F", "D", "E", "M", "W"] // Fetch, decode, execute, memory and write.

const column = 28.4 // From one cycle to the next.
const left = 104 // Where the first stage of the first instruction goes, counted from the left.
const row = 30 // From one instruction to the next.
const top = 32 // How far down the first instruction is.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type StageProps = {
	instruction: number // Which instruction it belongs to, from 0.
	name: string
	stage: number // Which stage it is, from 0.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Five instructions on their way through my processor. Each one starts before the last one is done, and the second one
 * gets the result of the first one early.
 *
 * @returns The drawing
 */
export function Pipeline() {
	const busyLeft = left + busyCycle * column
	const label = "Five instructions that overlap in the pipeline. In cycle 5 every stage is busy, and the result of the "
		+ "first instruction skips ahead to the second."

	return (
		<Drawing height={247} label={label}>
			<rect className={styles.cycle} height="178" rx="5" width="29" x={busyLeft - 2.5} y="4" />
			{cycles.map((cycle, index) => (
				<text key={cycle} textAnchor="middle" x={left + index * column + 12} y="20">{cycle}</text>
			))}
			{instructions.map((instruction, index) => (
				<g key={instruction}>
					<text className={styles.code} x="0" y={top + index * row + 16}>{instruction}</text>
					{stages.map((name, stage) => <Stage instruction={index} key={name} name={name} stage={stage} />)}
				</g>
			))}
			<path className={styles.shortcut} d={`M${left + 3 * column - 8} ${top + 20} l12 13`} />
			<text x="0" y="203">Fetch, Decode, Execute, Memory, Write</text>
			<text className={styles.strong} x="0" y="222">White: in cycle 5, every stage is busy.</text>
			<text className={styles.blue} x="0" y="241">Blue: a result skips ahead to where it’s needed.</text>
		</Drawing>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The stage and the instruction
 * @returns A box with the letter of the stage
 */
function Stage({ instruction, name, stage }: StageProps) {
	const look = pickLook(instruction, stage)
	const x = left + (instruction + stage) * column
	const y = top + instruction * row

	return (
		<g className={styles[look]}>
			<rect height="23" rx="4" width="24" x={x} y={y} />
			<text className={styles.letter} textAnchor="middle" x={x + 12} y={y + 16}>{name}</text>
		</g>
	)
}

/**
 * @param instruction - Which instruction, from 0
 * @param stage - Which stage, from 0
 * @returns The look
 */
function pickLook(instruction: number, stage: number) {
	if (instruction + stage === busyCycle) return StageLook.busy
	if (instruction < 2 && stage === 2) return StageLook.shared
	return StageLook.plain
}
