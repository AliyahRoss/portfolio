// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const early = { fade: 85, gain: 235, start: 200 } // Most of the speed comes in the first minutes.
const late = { from: 60, gain: 0.8 } // After this many seconds, it also grows by this much every second.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param time - The time of the run, in seconds
 * @returns How fast the spark goes, in units per second. It never stops getting faster.
 */
export function findPace(time: number) {
	const growth = early.gain * (1 - Math.exp(-time / early.fade))
	return early.start + growth + Math.max(0, time - late.from) * late.gain
}
