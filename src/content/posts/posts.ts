// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { MDXContent } from "mdx/types"
import { photos } from "@/content/photos"
import Cats from "./cats.mdx"
import Graduation from "./graduation.mdx"
import Hobbies from "./hobbies.mdx"
import Lately from "./lately.mdx"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type PostPhoto = {
	alt: string
	/** The kitty that sits on top of its own photo. */
	owner?: string
	src?: string
}

export type Post = {
	Body: MDXContent
	/** A photo without a src holds the space until the real one is ready. */
	photos: readonly PostPhoto[]
	/** What the kitties wear around the post, if it's the first one. */
	outfit?: "graduate"
	/** Takes the full width of the page. */
	isWide?: boolean
	title: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** My posts, in the order the About page shows them. The first one goes at the top. */
export const posts: readonly [Post, ...Post[]] = [
	{ Body: Graduation, outfit: "graduate", photos: [photos.graduationDiploma], title: "I graduated!" },
	{
		Body: Cats,
		isWide: true,
		photos: [
			{ ...photos.kaneki, owner: "Kaneki" },
			{ ...photos.lady, owner: "Lady" },
			{ ...photos.muffin, owner: "Muffin" }
		],
		title: "Meet the kitties"
	},
	{ Body: Hobbies, photos: [{ alt: "Hobby photo" }], title: "When I’m not soldering" },
	{ Body: Lately, photos: [{ alt: "Anything I like" }], title: "Lately" }
]
