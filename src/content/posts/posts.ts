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
export type Post = {
	Body: MDXContent
	/** A photo without a src holds the space until the real one is ready. */
	photos: readonly { alt: string, src?: string }[]
	/** Takes the full width of the page. */
	isWide?: boolean
	title: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** My posts, in the order the About page shows them. The first one goes at the top. */
export const posts: readonly [Post, ...Post[]] = [
	{ Body: Graduation, photos: [photos.graduationDiploma], title: "I graduated!" },
	{
		Body: Cats,
		isWide: true,
		photos: [{ alt: "Kaneki" }, { alt: "Lady" }, { alt: "Muffin" }],
		title: "Meet the kitties"
	},
	{ Body: Hobbies, photos: [{ alt: "Hobby photo" }], title: "When I’m not soldering" },
	{ Body: Lately, photos: [{ alt: "Anything I like" }], title: "Lately" }
]
