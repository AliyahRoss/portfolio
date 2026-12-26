// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { connection } from "next/server"
import { findUpdates } from "@/server/news/gitHub"
import { StatusCode } from "@/shared/requests/statusCode"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The changes
 */
export async function GET() {
	// Without this, the answer from the day the site was built would stay forever
	await connection()
	try {
		return Response.json(await findUpdates())
	} catch (error) {
		console.error("The GitHub updates couldn't be loaded.", error)
		return Response.json(null, { status: StatusCode.badGateway })
	}
}
