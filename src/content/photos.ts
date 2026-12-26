// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type PhotoInfo = {
	alt: string // What the photo shows, for people who can't see it.
	src: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

// Photos of me. Add new ones with "npm run photo", which removes the location and other hidden data.
export const photos = {
	ceramicPainting: {
		alt: "A painted box with a purple flower, next to someone painting a frog with a sword on a dish",
		src: "/photos/ceramic-painting.jpg"
	},
	clayFlowers: { alt: "Two white flowers made of clay, with thin curled petals", src: "/photos/clay-flowers.jpg" },
	graduationCap: { alt: "Smiling in a blue graduation cap", src: "/photos/graduation-cap.jpg" },
	graduationDiploma: {
		alt: "Smiling in a blue cap and gown, holding a University of Texas at Arlington diploma cover",
		src: "/photos/graduation-diploma.jpg"
	},
	kaneki: { alt: "Kaneki, a fluffy brown tabby, in the sunlight by a window", src: "/photos/kaneki-window.jpg" },
	lady: { alt: "Lady, a brown tabby, curled up on a blue blanket and glaring", src: "/photos/lady-blanket.jpg" },
	muffin: { alt: "Muffin, a small tabby with orange patches, asleep on the carpet", src: "/photos/muffin-nap.jpg" },
	portrait: {
		alt: "My photo set into a white and gold computer chip. I have curly dark red hair and tortoiseshell glasses",
		src: "/photos/portrait-chip.webp"
	}
} as const satisfies Record<string, PhotoInfo>
