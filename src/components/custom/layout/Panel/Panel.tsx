// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { BlockSides } from "@/components/core/BlockSides/BlockSides"
import { joinNames } from "@/shared/classNames"
import styles from "./Panel.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type PanelColor = "cerulean" | "espresso" | "navy" | "night" | "wine"

type PanelProps = {
	as?: "article" | "div" | "section"
	children: ReactNode
	color: PanelColor
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A solid block of color. Everything inside switches to light colors by itself. It looks
 * solid, seen a little from above.
 *
 * @param props - The content, the color, and which HTML element to use
 * @returns The panel
 */
export function Panel({ as: Tag = "div", children, color }: PanelProps) {
	return (
		<Tag className={joinNames(styles.panel, styles[color])} data-panel>
			<BlockSides />
			{children}
		</Tag>
	)
}
