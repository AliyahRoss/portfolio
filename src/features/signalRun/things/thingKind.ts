// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// Everything that can be on the road.
export enum ThingKind {
	bit = "bit",
	sign = "sign",

	// Prizes
	heart = "heart",
	magnet = "magnet",
	shield = "shield",
	yarn = "yarn",

	// Too tall to jump over
	capacitor = "capacitor",
	chip = "chip",
	coil = "coil",
	memory = "memory",

	// Low enough to jump over
	resistor = "resistor",
	roller = "roller",
	wideResistor = "wideResistor",

	// Only leaves room underneath
	lightning = "lightning",
	ribbon = "ribbon"
}
