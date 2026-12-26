// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { BlockSides } from "@/components/core/BlockSides/BlockSides"
import { joinNames } from "@/shared/helpers/classNames"
import styles from "./Card.module.css"
import { CardPadding } from "./cardPadding"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type CardProps = {
	as?: "article" | "div" | "li" | "section"
	children: ReactNode
	padding?: CardPadding
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * A box that groups related things. It looks like a solid block, seen a little from above.
 *
 * @param props - The content, how much space goes around it, and which HTML element to use
 * @returns The card
 */
export function Card({ as: Tag = "div", children, padding = CardPadding.medium }: CardProps) {
	return (
		<Tag className={joinNames(styles.card, styles[padding])}>
			<BlockSides />
			{children}
		</Tag>
	)
}
