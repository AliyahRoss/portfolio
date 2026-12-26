// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type PhotoInfo = {
	/** What the photo shows, for people who can't see it. */
	alt: string
	src: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** Photos of me. Add new ones with "npm run photo", which removes the location and other hidden data. */
export const photos = {
	graduationCap: { alt: "Smiling in a blue graduation cap", src: "/photos/graduation-cap.jpg" },
	graduationDiploma: {
		alt: "Smiling in a blue cap and gown, holding a University of Texas at Arlington diploma cover",
		src: "/photos/graduation-diploma.jpg"
	},
	kaneki: { alt: "Kaneki, a fluffy brown tabby, looking down at the camera", src: "/photos/kaneki.jpg" },
	lady: { alt: "Lady, a brown tabby with big round eyes, lying on her blankets", src: "/photos/lady.jpg" },
	muffin: { alt: "Muffin, a small tabby with orange patches, sitting on a blanket", src: "/photos/muffin.jpg" },
	portrait: {
		alt: "My photo set into a white and gold computer chip. I have curly dark red hair and tortoiseshell glasses",
		src: "/photos/portrait-chip.webp"
	}
} as const satisfies Record<string, PhotoInfo>
