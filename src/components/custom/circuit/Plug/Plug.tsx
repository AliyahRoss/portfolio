// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useId } from "react"
import { MetalGradient } from "@/components/custom/circuit/MetalGradient/MetalGradient"
import styles from "./Plug.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
// Swaps x and y, which turns an upright plug on its side
const onItsSide = "matrix(0 1 1 0 0 0)"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type PlugProps = {
	center: number
	contacts: readonly number[]
	isUpright?: boolean
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A connector where traces meet a card, with one metal contact for each trace. Use it inside Wiring.
 *
 * @param props - Where each contact goes along the plug, where the middle of the plug sits, and which way it stands
 * @returns The plug
 */
export function Plug({ center, contacts, isUpright = false }: PlugProps) {
	const id = useId()
	const metal = `url(#${id})`
	const start = Math.min(...contacts) - 15
	const length = Math.max(...contacts) + 15 - start
	const turn = isUpright ? undefined : onItsSide

	return (
		<g transform={turn}>
			<defs>
				<MetalGradient id={id} kind="contact" />
			</defs>
			{contacts.map((y) => <rect fill={metal} height="8" key={y} rx="3" width="28" x={center - 14} y={y - 4} />)}
			<rect className={styles.body} height={length} rx="5" width="16" x={center - 8} y={start} />
			{contacts.map((y) => <rect fill={metal} height="10" key={y} rx="2.5" width="8" x={center - 4} y={y - 5} />)}
		</g>
	)
}
