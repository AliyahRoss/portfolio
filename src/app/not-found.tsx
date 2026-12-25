// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Metadata } from "next"
import { ButtonLink } from "@/components/core/Button/ButtonLink"
import { Heading } from "@/components/core/Heading/Heading"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import { Via } from "@/components/custom/circuit/Via/Via"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { site } from "@/shared/site"
import styles from "./not-found.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
export const metadata: Metadata = { title: "Page not found" }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Shows when a page doesn't exist: a trace with a gap in it.
 *
 * @returns The page
 */
export default function NotFoundPage() {
	return (
		<>
			<main className={styles.page} id="content">
				<Wiring height={60} width={280}>
					<Trace points={[[8, 48], [70, 48], [70, 12], [112, 12]]} />
					<Trace points={[[168, 12], [210, 12], [210, 48], [272, 48]]} />
					<Via x={8} y={48} />
					<Via x={112} y={12} />
					<Via x={168} y={12} />
					<Via x={272} y={48} />
				</Wiring>
				<Heading level={1} size="title">No connection</Heading>
				<p>This page moved, or I haven’t built it yet.</p>
				<ButtonLink href="/">Go to the home page</ButtonLink>
			</main>
			<TitleBlock details={site} sheet="Not found" />
		</>
	)
}
