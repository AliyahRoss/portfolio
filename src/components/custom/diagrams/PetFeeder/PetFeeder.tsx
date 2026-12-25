// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./PetFeeder.module.css"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * How my pet feeder works: the controller turns a motor, and food drops into the bowl.
 *
 * @returns The drawing
 */
export function PetFeeder() {
	return (
		<Drawing height={120} label="A controller, which turns a motor that drops food into a bowl">
			<rect className={styles.box} height="62" rx="3" width="92" x="2" y="26" />
			<text className={styles.name} textAnchor="middle" x="48" y="62">STM32</text>
			<path className={styles.signal} d="M94 57 H148" />
			<circle className={styles.part} cx="180" cy="57" r="31" />
			<path className={styles.part} d="M180 57 V30 M180 57 L203 71 M180 57 L157 71" />
			<text textAnchor="middle" x="180" y="110">Motor</text>
			<path className={styles.signal} d="M212 57 H262" strokeDasharray="3 6" />
			<path className={styles.part} d="M266 52 H356 L344 84 H278 Z" />
			<path className={styles.food} d="M276 52 q35 -24 70 0 z" />
			<text textAnchor="middle" x="311" y="110">Bowl</text>
		</Drawing>
	)
}
