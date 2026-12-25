// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useId } from "react"
import { joinNames } from "@/shared/classNames"
import styles from "./Field.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type FieldProps = {
	autoComplete?: string
	defaultValue?: string
	error?: string
	hint?: string
	isMultiline?: boolean
	isRequired?: boolean
	label: string
	maxLength?: number
	name: string
	type?: "email" | "text"
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A labeled text box, with an optional hint and error message.
 *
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
			{isMultiline && <textarea rows={6} {...shared} />}
			{!isMultiline && <input type={type} {...shared} />}
			{error && <p className={styles.error} id={errorID} role="alert">{error}</p>}
		</div>
	)
}
