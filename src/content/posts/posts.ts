// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { MDXContent } from "mdx/types"
import { photos } from "@/content/photos"
import { CatName } from "@/shared/cats/catName"
import { Outfit } from "@/shared/cats/outfit"
import Cats from "./cats.mdx"
import Graduation from "./graduation.mdx"
import Hobbies from "./hobbies.mdx"
import Lately from "./lately.mdx"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type PostPhoto = {
	alt: string
	owner?: CatName // The kitty that sits on top of its own photo.
	position?: string // The side to keep when the photo is cropped. The middle is kept without it.
	src?: string
}

export type Post = {
	Body: MDXContent
	photos: readonly PostPhoto[] // A photo without a src holds the space until the real one is ready.
	outfit?: Outfit // What the kitties wear around the post, if it's the first one.
	isWide?: boolean // Takes the full width of the page.
	title: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

// My posts, in the order the About page shows them. The first one goes at the top.
export const posts: readonly [Post, ...Post[]] = [
	{ Body: Graduation, outfit: Outfit.graduate, photos: [photos.graduationDiploma], title: "I graduated!" },
	{
		Body: Cats,
		isWide: true,
		photos: [
			{ ...photos.kaneki, owner: CatName.kaneki, position: "left" },
			{ ...photos.lady, owner: CatName.lady },
			{ ...photos.muffin, owner: CatName.muffin }
		],
		title: "Meet the kitties"
	},
	{
		Body: Hobbies,
		photos: [
			{ ...photos.clayFlowers, position: "center 30%" },
			{ ...photos.ceramicPainting, position: "center 80%" }
		],
		title: "When I’m not soldering"
	},
	{ Body: Lately, photos: [{ alt: "Anything I like" }], title: "Lately" }
]
