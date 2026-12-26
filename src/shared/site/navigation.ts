// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const contentID = "content" // The ID of the main part of every page, where the link past the menu leads.

// The games with their own page, which the footer lists.
export const miniGames = [{ href: "/signal-run", label: "Signal Run" }] as const

// The pages in the main menu, in order.
export const navigation = [
	{ href: "/projects", label: "Projects" },
	{ href: "/about", label: "About" },
	{ href: "/contact", label: "Contact" },
	{ href: "/resume", label: "Resume" }
] as const
