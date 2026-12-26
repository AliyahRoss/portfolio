// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { catSounds } from "@/shared/catSounds"
import cap from "./pictures/cap.webp"
import fight from "./pictures/fight.webp"
import kanekiGraduate from "./pictures/kaneki-graduate.webp"
import kanekiScholar from "./pictures/kaneki-scholar.webp"
import kanekiPlain from "./pictures/kaneki.webp"
import ladyGraduate from "./pictures/lady-graduate.webp"
import ladyScholar from "./pictures/lady-scholar.webp"
import ladyPlain from "./pictures/lady.webp"
import muffinGraduate from "./pictures/muffin-graduate.webp"
import muffinScholar from "./pictures/muffin-scholar.webp"
import muffinPlain from "./pictures/muffin.webp"
import things from "./pictures/things.webp"
import toys from "./pictures/toys.webp"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * My cats, what each one says when petted, their pictures, and what makes them different. The pictures are imported, so
 * their addresses change when they do, and a browser never shows an old one.
 */
export const cats = [
	{
		name: "Kaneki",
		outfits: { graduate: kanekiGraduate.src, scholar: kanekiScholar.src },
		sound: catSounds.Kaneki,
		sprites: kanekiPlain.src,
		traits: { hasLongTail: true, isGrumpy: false, scruff: 0.12 }
	},
	{
		name: "Lady",
		outfits: { graduate: ladyGraduate.src, scholar: ladyScholar.src },
		sound: catSounds.Lady,
		sprites: ladyPlain.src,
		traits: { hasLongTail: false, isGrumpy: true, scruff: 0.22 }
	},
	{
		name: "Muffin",
		outfits: { graduate: muffinGraduate.src, scholar: muffinScholar.src },
		sound: catSounds.Muffin,
		sprites: muffinPlain.src,
		traits: { hasLongTail: false, isGrumpy: false, scruff: 0.33 }
	}
] as const

/** The pictures that all cats share. */
export const sharedSprites = {
	cap: cap.src,
	fight: fight.src,
	things: things.src,
	toys: toys.src
}
