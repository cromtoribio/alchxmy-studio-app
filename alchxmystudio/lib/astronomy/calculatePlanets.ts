import * as swe from "swisseph-v2";
import { getZodiacPosition } from "./zodiac";

swe.swe_set_ephe_path("/ephe");

const year = 1776;
const month = 7;
const day = 4;
const hour = 17;
const minute = 10;
const timezoneOffset = -5; // PST (UTC-8), EST (UTC-5)

const julianDay = swe.swe_julday(
    year,
    month,
    day,
    hour + minute / 60 - timezoneOffset,
    swe.SE_GREG_CAL,
);

function calculatePlanetPositions(julianDay: number) {
    const planets = [
        swe.SE_SUN,
        swe.SE_MOON,
        swe.SE_MERCURY,
        swe.SE_VENUS,
        swe.SE_MARS,
        swe.SE_JUPITER,
        swe.SE_SATURN,
        swe.SE_URANUS,
        swe.SE_NEPTUNE,
        swe.SE_PLUTO,
    ];

    const positions: { [key: string]: number } = {};

    for (const planet of planets) {
        swe.swe_calc(julianDay, planet, swe.SEFLG_MOSEPH, (body) => {
            if ("error" in body) {
                console.error(
                    `Error calculating position for planet ${planet}: ${body.error}`,
                );
                return;
            } else if ("longitude" in body) {
                const name = swe.swe_get_planet_name(planet);
                positions[name.name] = body.longitude;
            }
        });
    }

    return positions;
}

const planetPositions = calculatePlanetPositions(julianDay);

const zodiacPositions: { [key: string]: ReturnType<typeof getZodiacPosition> } =
    {};

for (const [planet, longitude] of Object.entries(planetPositions)) {
    const zodiacPosition = getZodiacPosition(longitude);
    zodiacPositions[planet] = zodiacPosition;
}

console.table(
    Object.entries(zodiacPositions).map(([planet, pos]) => ({
        Planet: planet,
        Sign: pos.sign,
        Degree: pos.formatted,
    })),
);
