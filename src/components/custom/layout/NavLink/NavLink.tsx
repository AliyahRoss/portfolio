"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { usePathname } from "next/navigation"
import { NewTabLink } from "@/components/core/NewTabLink/NewTabLink"
import styles from "./NavLink.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type NavLinkProps = {
	href: string
	label: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A menu link that marks itself when the visitor is on its page, or on a page inside it.
 *
 * @param props - Where the link goes and what it says
 * @returns The link
 */
export function NavLink({ href, label }: NavLinkProps) {
	const current = currentState(href, usePathname())
	return <NewTabLink aria-current={current} className={styles.link} href={href}>{label}</NewTabLink>
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Works out how a link relates to the page being shown.
 *
 * @param href - Where the link goes
 * @param pathname - The page being shown
 * @returns "page" for the same page, true for a page inside it, otherwise undefined
 */
function currentState(href: string, pathname: string) {
	if (pathname === href) return "page"
	if (pathname.startsWith(`${href}/`)) return true
	return undefined
}
