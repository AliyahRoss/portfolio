// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { Card } from "@/components/core/Card/Card"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import styles from "./Specimen.module.css"
import { SpecimenLayout } from "./specimenLayout"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type SpecimenProps = {
	children: ReactNode
	layout?: SpecimenLayout
	title: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The title, the examples and how to arrange them
 * @returns The section
 */
export function Specimen({ children, layout = SpecimenLayout.row, title }: SpecimenProps) {
	return (
		<Card as="section">
			<div className={styles.content}>
				<Heading level={2} size={HeadingSize.card}>{title}</Heading>
				<div className={styles[layout]}>{children}</div>
			</div>
		</Card>
	)
}
