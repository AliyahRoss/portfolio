// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ComponentProps } from "react"
import { SiteLink } from "@/components/core/SiteLink/SiteLink"
import { joinNames } from "@/shared/helpers/classNames"
import styles from "./TextLink.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type TextLinkProps = Omit<ComponentProps<typeof SiteLink>, "className" | "style"> & {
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
	return <SiteLink className={className} {...rest} />
}
