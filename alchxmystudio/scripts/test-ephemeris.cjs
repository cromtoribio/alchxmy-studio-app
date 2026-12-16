// A known test date, expressed in Universal Time (UTC)
const date = {
    year: 1983,
    month: 5,
    day: 31,
    hour: 7,
};

// Convert the date into a Julian Day number
const julianDay = swe.swe_julday(
    date.year,
    date.month,
    date.day,
    date.hour,
    swe.SE_GREG_CAL,
);

// Request planetary coordinates and speed
const flags = swe.SEFLG_SPEED | swe.SEFLG_MOSEPH;

// Calculate the Moon's position
swe.swe_calc_ut(julianDay, swe.SE_MOON, flags, (moon) => {
    if (moon.error) {
        console.error("Calculation error:", moon.error);
        return;
    }

    const signs = [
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

    const longitude = moon.longitude;
    const signIndex = Math.floor(longitude / 30);
    const degreeInSign = longitude % 30;

    console.log("Julian Day:", julianDay);
    console.log("Moon longitude:", longitude);
    console.log("Moon sign:", signs[signIndex]);
    console.log("Degree in sign:", degreeInSign.toFixed(4));
    console.log("Latitude:", moon.latitude);
    console.log("Daily speed:", moon.longitudeSpeed);
});
