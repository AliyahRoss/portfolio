// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Button } from "@/components/core/Button/Button"
import { ButtonSize, ButtonVariant } from "@/components/core/Button/buttonLook"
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
					size={ButtonSize.small}
					variant={ButtonVariant.tab}
				>
					{option}
				</Button>
			))}
		</div>
	)
}
