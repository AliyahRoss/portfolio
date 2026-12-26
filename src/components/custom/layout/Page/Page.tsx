// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { joinNames } from "@/shared/helpers/classNames"
import { contentID } from "@/shared/site/navigation"
import type { Outfit } from "@/shared/cats/outfit"
import styles from "./Page.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type PageProps = {
	children: ReactNode
	isNarrow?: boolean
	outfit?: Outfit // What the kitties wear on this page, or how they feel.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The content, whether it's narrow enough to read like a document, and the kitties' outfit
 * @returns The main part
 */
export function Page({ children, isNarrow = false, outfit }: PageProps) {
	const className = joinNames(styles.page, isNarrow && styles.narrow)
	return <main className={className} data-outfit={outfit} id={contentID}>{children}</main>
}
