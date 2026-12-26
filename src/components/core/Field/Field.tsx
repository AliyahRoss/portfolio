// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useId, type HTMLInputTypeAttribute } from "react"
import { joinNames } from "@/shared/helpers/classNames"
import styles from "./Field.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const textRows = 6 // How many lines of text fit before a tall text box scrolls.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type FieldProps = {
	error?: string
	hint?: string
	label: string

	isMultiline?: boolean
	isRequired?: boolean

	autoComplete?: string
	defaultValue?: string
	maxLength?: number
	name: string
	type?: HTMLInputTypeAttribute
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The label, name and settings of the text box
 * @returns The field
 */
export function Field({ error, hint, isMultiline, isRequired, label, type = "text", ...rest }: FieldProps) {
	const id = useId()
	const errorID = `${id}-error`
	const hintID = `${id}-hint`
	const describedBy = joinNames(hint && hintID, error && errorID)
	const shared = {
		"aria-describedby": describedBy || undefined,
		"aria-invalid": Boolean(error),
		"className": styles.input,
		id,
		"required": isRequired,
		...rest
	}

	return (
		<div className={styles.field}>
			<label className={styles.label} htmlFor={id}>{label}</label>
			{hint && <p className={styles.hint} id={hintID}>{hint}</p>}
			{isMultiline && <textarea rows={textRows} {...shared} />}
			{!isMultiline && <input type={type} {...shared} />}
			{error && <p className={styles.error} id={errorID} role="alert">{error}</p>}
		</div>
	)
}
