// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Card } from "@/components/core/Card/Card"
import { Heading } from "@/components/core/Heading/Heading"
import styles from "./Specimen.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type SpecimenProps = {
	children: ReactNode
	layout?: "grid" | "row" | "stack"
	title: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * One labeled part of the design system page.
 *
 * @param props - The title, the examples and how to arrange them
 * @returns The section
 */
export function Specimen({ children, layout = "row", title }: SpecimenProps) {
	return (
		<Card as="section">
			<div className={styles.content}>
				<Heading level={2} size="card">{title}</Heading>
				<div className={styles[layout]}>{children}</div>
			</div>
		</Card>
	)
}
