// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Metadata } from "next"
import { SiteFooter } from "./SiteFooter"
import { ButtonLink } from "@/components/core/Button/ButtonLink"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import { Via } from "@/components/custom/circuit/Via/Via"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import { GameSwitch } from "@/features/signalRun/GameSwitch/GameSwitch"
import { PlayButton } from "@/features/signalRun/PlayButton/PlayButton"
import { contentID } from "@/shared/site/navigation"
import styles from "./not-found.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const metadata: Metadata = { title: "Page not found" }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Shows when a page doesn't exist: a trace with a gap in it, and a game for whoever got lost.
 *
 * @returns The page
 */
export default function NotFoundPage() {
	return (
		<GameSwitch>
			<main className={styles.page} id={contentID}>
				<Wiring height={60} width={280}>
					<Trace points={[[8, 48], [54, 48], [90, 12], [112, 12]]} />
					<Trace points={[[168, 12], [190, 12], [226, 48], [272, 48]]} />
					<Via x={8} y={48} />
					<Via x={112} y={12} />
					<Via x={168} y={12} />
					<Via x={272} y={48} />
				</Wiring>
				<Heading level={1} size={HeadingSize.title}>No connection</Heading>
				<p>This page moved, or I haven’t built it yet.</p>
				<div className={styles.ways}>
					<ButtonLink href="/">Go to the home page</ButtonLink>
					<PlayButton />
				</div>
			</main>
			<SiteFooter sheet="Not found" />
		</GameSwitch>
	)
}
