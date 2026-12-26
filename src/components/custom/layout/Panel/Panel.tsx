// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { BlockSides } from "@/components/core/BlockSides/BlockSides"
import { joinNames } from "@/shared/helpers/classNames"
import type { Outfit } from "@/shared/cats/outfit"
import type { PanelColor } from "@/shared/projects/projectKinds"
import styles from "./Panel.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type PanelProps = {
	as?: "article" | "div" | "section"
	children: ReactNode
	color: PanelColor
	outfit?: Outfit // What the kitties wear when they sit on it.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * A solid block of color. Everything inside switches to light colors by itself. It looks
 * solid, seen a little from above.
 *
 * @param props - The content, the color, which HTML element to use, and the kitties' outfit
 * @returns The panel
 */
export function Panel({ as: Tag = "div", children, color, outfit }: PanelProps) {
	return (
		<Tag className={joinNames(styles.panel, styles[color])} data-outfit={outfit} data-panel>
			<BlockSides />
			{children}
		</Tag>
	)
}
