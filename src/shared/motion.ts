// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Checks whether the visitor asked their system for less motion.
 *
 * @returns Whether things should stay still
 */
export function prefersStillness() {
	return matchMedia("(prefers-reduced-motion: reduce)").matches
}
