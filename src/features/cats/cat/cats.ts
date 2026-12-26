// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import cap from "@/features/cats/pictures/cap.webp"
import fight from "@/features/cats/pictures/fight.webp"
import kanekiGraduate from "@/features/cats/pictures/kaneki-graduate.webp"
import kanekiScholar from "@/features/cats/pictures/kaneki-scholar.webp"
import kanekiPlain from "@/features/cats/pictures/kaneki.webp"
import ladyGraduate from "@/features/cats/pictures/lady-graduate.webp"
import ladyScholar from "@/features/cats/pictures/lady-scholar.webp"
import ladyPlain from "@/features/cats/pictures/lady.webp"
import muffinGraduate from "@/features/cats/pictures/muffin-graduate.webp"
import muffinScholar from "@/features/cats/pictures/muffin-scholar.webp"
import muffinPlain from "@/features/cats/pictures/muffin.webp"
import things from "@/features/cats/pictures/things.webp"
import toys from "@/features/cats/pictures/toys.webp"
import { CatName } from "@/shared/cats/catName"
import { catSounds } from "@/shared/cats/catSounds"
import { Outfit } from "@/shared/cats/outfit"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

// My cats, what each one says when petted, their pictures, and what makes them different. The pictures are imported, so
// their addresses change when they do, and a browser never shows an old one.
export const cats = [
	{
		name: CatName.kaneki,
		outfits: { [Outfit.graduate]: kanekiGraduate.src, [Outfit.scholar]: kanekiScholar.src },
		sound: catSounds[CatName.kaneki],
		sprites: kanekiPlain.src,
		traits: { hasLongTail: true, isGrumpy: false, scruff: 0.12 }
	},
	{
		name: CatName.lady,
		outfits: { [Outfit.graduate]: ladyGraduate.src, [Outfit.scholar]: ladyScholar.src },
		sound: catSounds[CatName.lady],
		sprites: ladyPlain.src,
		traits: { hasLongTail: false, isGrumpy: true, scruff: 0.22 }
	},
	{
		name: CatName.muffin,
		outfits: { [Outfit.graduate]: muffinGraduate.src, [Outfit.scholar]: muffinScholar.src },
		sound: catSounds[CatName.muffin],
		sprites: muffinPlain.src,
		traits: { hasLongTail: false, isGrumpy: false, scruff: 0.33 }
	}
] as const

// The pictures that all cats share.
export const sharedSprites = {
	cap: cap.src,
	fight: fight.src,
	things: things.src,
	toys: toys.src
}
