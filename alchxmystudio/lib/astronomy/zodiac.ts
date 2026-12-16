// Calculate the astrological sign associated with a particular longitude in degrees (0-360)
// returns an object containing the sign name, index, degree within the sign, and formatted string representation

export const ZODIAC_SIGNS = [
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
];

export const getZodiacPosition = (longitude: number) => {
    // Normalize the longitude to be within 0-360 degrees
    const normalizedLongitude = ((longitude % 360) + 360) % 360;

    // Each zodiac sign spans 30 degrees
    const signIndex = Math.floor(normalizedLongitude / 30);
    const sign = ZODIAC_SIGNS[signIndex];

    // Calculate the degrees within the sign
    const degreeInSign = normalizedLongitude % 30;
    const degreeInSignFormatted = `${Math.floor(degreeInSign)}° ${Math.floor((degreeInSign % 1) * 60)}' ${Math.floor((((degreeInSign % 1) * 60) % 1) * 60)}"`;

    return {
        sign,
        signIndex,
        degreeInSign,
        formatted: degreeInSignFormatted,
    };
};
