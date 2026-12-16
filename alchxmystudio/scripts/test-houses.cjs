const swe = require("swisseph-v2");

const julianDay = swe.swe_julday(1997, 1, 25, 15 + 53 / 60, swe.SE_GREG_CAL);

// Berkeley, California
const latitude = 37.8715;
const longitude = -122.273;

// E = Equal houses, beginning at the Ascendant
const houseSystem = "E";

console.log("Julian Day:", julianDay);
console.log("House system:", houseSystem);

swe.swe_houses(julianDay, latitude, longitude, houseSystem, (result) => {
    console.dir(result, { depth: null });
});
