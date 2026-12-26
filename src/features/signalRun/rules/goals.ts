// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// What a run keeps count of.
export enum Count {
	bits = "bits",
	closeCalls = "closeCalls",
	meters = "meters",
	metersUnhurt = "metersUnhurt",
	place = "place",
	streak = "streak",

	duckedLady = "duckedLady",
	passedKaneki = "passedKaneki",
	passedLady = "passedLady",
	passedMuffin = "passedMuffin",
	rolledYarn = "rolledYarn",
	zoomedThrough = "zoomedThrough"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const shownAtOnce = 3

// Things to try, from easy to hard. Finished ones are saved by their ID, so an ID never changes.
export const goals: readonly Goal[] = [
	{ count: Count.passedKaneki, id: "kaneki3", need: 3, text: "Dodge Kaneki 3 times in one run" },
	{ count: Count.rolledYarn, id: "yarn1", need: 1, text: "Roll yarn to distract the kitties" },
	{ count: Count.bits, id: "bits60", need: 60, text: "Grab 60 bits in one run" },
	{ count: Count.place, id: "place1", need: 1, text: "Reach the Power supply" },
	{ count: Count.duckedLady, id: "duck1", need: 1, text: "Duck under Lady’s paw" },
	{ count: Count.streak, id: "streak4", need: 4, text: "Get a ×4 streak" },
	{ count: Count.zoomedThrough, id: "zoom1", need: 1, text: "Dash right through a kitty" },
	{ count: Count.passedMuffin, id: "muffin5", need: 5, text: "Pass Muffin 5 times in one run" },
	{ count: Count.metersUnhurt, id: "unhurt500", need: 500, text: "Run 500 m without a scratch" },
	{ count: Count.place, id: "place2", need: 2, text: "Reach Memory lane" },
	{ count: Count.closeCalls, id: "close8", need: 8, text: "Squeeze past 8 parts in one run" },
	{ count: Count.bits, id: "bits250", need: 250, text: "Grab 250 bits in one run" },
	{ count: Count.place, id: "place3", need: 3, text: "Reach the Fan room" },
	{ count: Count.zoomedThrough, id: "zoom3", need: 3, text: "Dash through 3 kitties in one run" },
	{ count: Count.metersUnhurt, id: "unhurt1500", need: 1500, text: "Run 1,500 m without a scratch" },
	{ count: Count.meters, id: "meters3500", need: 3500, text: "Run 3,500 m" }
]

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type Goal = {
	count: Count
	id: string
	need: number
	text: string
}

type Tally = Record<Count, number>

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns A tally with nothing on it
 */
export function createTally(): Tally {
	return {
		[Count.bits]: 0,
		[Count.closeCalls]: 0,
		[Count.meters]: 0,
		[Count.metersUnhurt]: 0,
		[Count.place]: 0,
		[Count.streak]: 1,

		[Count.duckedLady]: 0,
		[Count.passedKaneki]: 0,
		[Count.passedLady]: 0,
		[Count.passedMuffin]: 0,
		[Count.rolledYarn]: 0,
		[Count.zoomedThrough]: 0
	}
}

/**
 * @param done - The IDs of the finished goals
 * @returns The next few goals
 */
export function listNextGoals(done: readonly string[]) {
	return goals.filter(({ id }) => !done.includes(id)).slice(0, shownAtOnce)
}

/**
 * @param done - The IDs of the finished goals
 * @param tally - What the run has counted so far
 * @returns The goals it just finished
 */
export function listReachedGoals(done: readonly string[], tally: Tally) {
	return listNextGoals(done).filter(({ count, need }) => tally[count] >= need)
}
