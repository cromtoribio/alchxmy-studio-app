const swe = require("swisseph-v2");

// Tell Swiss Ephemeris where its data files live.
swe.swe_set_ephe_path("./ephe");

const julianDay = swe.swe_julday(1997, 1, 25, 15 + 53 / 60, swe.SE_GREG_CAL);

// Use Swiss Ephemeris mode for Chiron.
const flags = swe.SEFLG_SPEED | swe.SEFLG_SWIEPH;

swe.swe_calc_ut(julianDay, swe.SE_CHIRON, flags, (result) => {
    if (result.error) {
        console.error("Calculation error:", result.error);
        return;
    }

    console.log("CHIRON");
    console.log("=======================");
    console.log("Longitude:", result.longitude);
    console.log("Latitude:", result.latitude);
    console.log("Daily speed:", result.longitudeSpeed);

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

    const signIndex = Math.floor(result.longitude / 30);

    console.log("Sign:", signs[signIndex]);
    console.log("Degree:", result.longitude % 30);
});
