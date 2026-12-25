// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Button } from "@/components/core/Button/Button"
import styles from "./FilterBar.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type FilterBarProps<Option extends string> = {
	label: string
	onChange: (option: Option) => void
	options: readonly Option[]
	selected: Option
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A row of buttons where one is always selected.
 *
 * @param props - The options, the selected one, and what to do when it changes
 * @returns The filter bar
 */
export function FilterBar<Option extends string>({ label, onChange, options, selected }: FilterBarProps<Option>) {
	return (
		<div aria-label={label} className={styles.bar} role="group">
			{options.map((option) => (
				<Button
					aria-pressed={option === selected}
					key={option}
					onClick={() => onChange(option)}
					size="small"
					variant="secondary"
				>
					{option}
				</Button>
			))}
		</div>
	)
}
