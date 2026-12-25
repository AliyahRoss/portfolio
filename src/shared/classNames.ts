// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Joins class names, and leaves out the ones that don't apply.
 *
 * @param names - Each name, or something empty to skip it
 * @returns The names with spaces between them
 */
export function joinNames(...names: readonly (false | string | undefined)[]) {
	return names.filter(Boolean).join(" ")
}
