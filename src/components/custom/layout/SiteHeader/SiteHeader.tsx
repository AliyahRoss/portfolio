// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { NewTabLink } from "@/components/core/NewTabLink/NewTabLink"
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
			<NewTabLink className={styles.name} href="/">{name}</NewTabLink>
			<nav aria-label="Main" className={styles.menu}>
				{pages.map((page) => <NavLink key={page.href} {...page} />)}
			</nav>
			<ThemeToggle />
		</header>
	)
}
