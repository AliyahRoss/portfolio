// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import styles from "./SpecList.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type SpecListProps = {
	specs: readonly { label: string, value: string }[]
	title?: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The heading, and each fact with its label
 * @returns The list
 */
export function SpecList({ specs, title = "Specs" }: SpecListProps) {
	return (
		<section className={styles.specs}>
			<Heading level={2} size={HeadingSize.card}>{title}</Heading>
			<dl>
				{specs.map(({ label, value }) => (
					<div className={styles.spec} key={label}>
						<dt className={styles.label}>{label}</dt>
						<dd className={styles.value}>{value}</dd>
					</div>
				))}
			</dl>
		</section>
	)
}
