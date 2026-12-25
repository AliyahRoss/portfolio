// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import Link from "next/link"
import type { ComponentProps } from "react"
import { joinNames } from "@/shared/classNames"
import styles from "./TextLink.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type TextLinkProps = Omit<ComponentProps<typeof Link>, "className" | "style"> & {
	isStandalone?: boolean
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * An underlined link. Standalone links sit outside a sentence and get a taller touch area.
 *
 * @param props - Whether it stands alone, plus anything a normal link takes
 * @returns The link
 */
export function TextLink({ isStandalone = false, ...rest }: TextLinkProps) {
	const className = joinNames(styles.link, isStandalone && styles.standalone)
	return <Link className={className} {...rest} />
}
