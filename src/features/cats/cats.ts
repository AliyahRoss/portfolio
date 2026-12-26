// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { catSounds } from "@/shared/catSounds"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** My cats, what each one says when petted, and what makes them different. */
export const cats = [
	{
		name: "Kaneki",
		sound: catSounds.Kaneki,
		sprites: "/cats/kaneki.webp",
		traits: { hasLongTail: true, isGrumpy: false, scruff: 0.12 }
	},
	{
		name: "Lady",
		sound: catSounds.Lady,
		sprites: "/cats/lady.webp",
		traits: { hasLongTail: false, isGrumpy: true, scruff: 0.22 }
	},
	{
		name: "Muffin",
		sound: catSounds.Muffin,
		sprites: "/cats/muffin.webp",
		traits: { hasLongTail: false, isGrumpy: false, scruff: 0.33 }
	}
] as const

/** The pictures that all cats share. */
export const sharedSprites = { fight: "/cats/fight.webp", things: "/cats/things.webp", toys: "/cats/toys.webp" }
