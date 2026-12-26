// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { SiteLink } from "@/components/core/SiteLink/SiteLink"
import { NavLink } from "@/components/custom/layout/NavLink/NavLink"
import { ThemeToggle } from "@/components/custom/layout/ThemeToggle/ThemeToggle"
import styles from "./SiteHeader.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type SiteHeaderProps = {
	name: string
	pages: readonly { href: string, label: string }[]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The top of every page: the name, the main menu and the light or dark button.
 *
 * @param props - The name and the pages in the menu
 * @returns The header
 */
export function SiteHeader({ name, pages }: SiteHeaderProps) {
	return (
		<header className={styles.header}>
			<SiteLink className={styles.name} href="/">{name}</SiteLink>
			<nav aria-label="Main" className={styles.menu}>
				{pages.map((page) => <NavLink key={page.href} {...page} />)}
			</nav>
			<ThemeToggle />
		</header>
	)
}
