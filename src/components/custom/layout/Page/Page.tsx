// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { joinNames } from "@/shared/classNames"
import styles from "./Page.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type PageProps = {
	children: ReactNode
	isNarrow?: boolean
	/** What the kitties wear on this page, or how they feel. */
	outfit?: "hungry"
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The main part of a page, which sets its width and spacing.
 *
 * @param props - The content, whether it's narrow enough to read like a document, and the kitties' outfit
 * @returns The main part
 */
export function Page({ children, isNarrow = false, outfit }: PageProps) {
	const className = joinNames(styles.page, isNarrow && styles.narrow)
	return <main className={className} data-outfit={outfit} id="content">{children}</main>
}
