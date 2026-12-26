// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const computing = matchWords(
	"ARPANET, calculators?, compilers?, computer\\w*, electronic\\w*, integrated circuit, microchips?, "
	+ "microprocessors?, operating system, programming, robot\\w*, semiconductors?, software, transistors?, "
	+ "World Wide Web"
)

const machines = matchWords(
	"aircraft, airplane, airship, automobile, bridge, canal, dam, expedition, jetliner, locomotive, museum, "
	+ "observatory, railroad, railway, skyscraper, steam\\w*, subway, tallest, tunnel"
)

const science = matchWords(
	"asteroid, astronaut\\w*, astronom\\w*, atom, chemi\\w+, comet, cosmonaut\\w*, DNA, electric\\w*, "
	+ "engineer\\w*, engines?, genomes?, inventor\\w*, invents?, lasers?, mathematic\\w*, NASA, orbits?, "
	+ "patent\\w*, physic(?:s|ists?), planets?, probe, radar, rover, satellites?, scientists?, spacecraft, "
	+ "space (?:shuttle|station|telescope), telegraph, telephones?, telescopes?, vaccin\\w*, X-rays?"
)

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** What the events on my site are about. The first topic is my own field, so it's the first choice. */
export const topics = [computing, science, machines]

/** Wikipedia lists a lot of wars, crashes and crimes. Events with these words never show. */
export const upsetting = matchWords(
	"abduct\\w*, abus\\w*, accident\\w*, airstrike\\w*, army, arrest\\w*, assassin\\w*, attack\\w*, "
	+ "battles?, behead\\w*, bomb\\w*, burn\\w*, captur\\w*, casualt\\w*, collaps\\w*, collid\\w*, "
	+ "collisions?, condemn\\w*, Confederate, conflict, convict\\w*, coup, crash\\w*, dead, deadly, deaths?, "
	+ "derail\\w*, destroy\\w*, die[ds]?, disaster\\w*, disintegrat\\w*, drown\\w*, earthquake\\w*, "
	+ "execut\\w*, explo(?:de|des|ded|sions?|sives?), fail\\w*, fatal\\w*, fires?, forces?, gun\\w*, hang\\w*, "
	+ "hijack\\w*, hostages?, injur\\w*, invad\\w*, invasion, kidnap\\w*, kill\\w*, lost, lynch\\w*, "
	+ "massacre\\w*, militants?, military, militia\\w*, missiles?, murder\\w*, navy, Nazi\\w*, nuclear, "
	+ "perish\\w*, prison\\w*, protest\\w*, rape\\w*, rebel\\w*, riot\\w*, sanction\\w*, sank, sexual\\w*, "
	+ "shoot\\w*, shot, sink\\w*, slave\\w*, stolen, strikes?, suicides?, terror\\w*, troops, victims?, wars?, "
	+ "warships?, weapons?, wound\\w*, wreck\\w*"
)

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Makes a search for any of these words. A word can end in \w* to include its longer forms.
 *
 * @param words - The words, with a comma after each
 * @returns The search
 */
function matchWords(words: string) {
	return new RegExp(`\\b(${words.split(", ").join("|")})\\b`, "i")
}
