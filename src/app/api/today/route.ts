// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { findEvent } from "@/server/news/history"
import { StatusCode } from "@/shared/requests/statusCode"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const monthAndDay = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/ // A day like 12-25.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Answers with an event from computing, science or engineering. The visitor's browser says which day it is, because the
 * server may already be in tomorrow.
 *
 * @param request - The request, with a day like 12-25
 * @returns The event, or null if nothing fits that day
 */
export async function GET(request: Request) {
	const day = new URL(request.url).searchParams.get("day") || ""
	if (!monthAndDay.test(day)) return Response.json(null, { status: StatusCode.badRequest })
	try {
		return Response.json(await findEvent(day))
	} catch (error) {
		console.error("Today in history couldn't be loaded.", error)
		return Response.json(null, { status: StatusCode.badGateway })
	}
}
