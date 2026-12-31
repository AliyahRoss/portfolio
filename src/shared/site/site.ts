// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const focus = "FPGA design, embedded systems and hardware testing"

// My details and links. Every page reads them from here, so a link only ever changes in one place.
export const site = {
	name: "Aliyah Ross",
	role: "Computer Engineer",
	studies: "with a certificate in Embedded Systems and a minor in History",

	description: `Computer engineer focused on ${focus}.`,
	focus,

	address: "https://aliyah.engineer", // Where the site lives. Search engines and shared links need the full address.

	email: "aliyahlinaross@gmail.com",
	github: "https://github.com/AliyahRoss",
	linkedIn: "https://www.linkedin.com/in/aliyah-ross-565b16305/",
	location: "Columbus, Ohio"
} as const
