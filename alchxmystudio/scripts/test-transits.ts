import {
    calculateNatalChart,
    calculateTransitPlanets,
    calculateTransitPoints,
    toJulianDay,
} from "../lib/astronomy-AI/ephemeris";

import { calculateTransitAspects } from "../lib/astronomy-AI/transits";

async function main() {
    // 1. Calculate natal chart
    const birthData = {
        date: new Date("1997-01-25T15:53:00Z"),
        latitude: 37.8715,
        longitude: -122.273,
        houseSystem: "E" as const,
    };

    const natalChart = await calculateNatalChart(birthData);

    // 2. Calculate transit date
    const transitDate = new Date("2026-11-21T12:00:00Z");
    const transitJulianDay = toJulianDay(transitDate);

    console.log("Transit Julian Day:", transitJulianDay);

    // 3. Calculate transiting planets
    const transitPlanets = await calculateTransitPlanets(transitJulianDay);

    console.log("\nTRANSITING PLANETS");

    console.table(
        transitPlanets.map((planet) => ({
            Planet: planet.name,
            Sign: planet.sign,
            Degree: planet.degreeInSign.toFixed(4),
            Speed: planet.longitudeSpeed.toFixed(4),
            Retrograde: planet.retrograde,
        })),
    );

    // 4. Calculate additional transit points
    const transitPoints = await calculateTransitPoints(transitJulianDay);

    console.log("\nTRANSITING ADDITIONAL POINTS");

    console.table(
        transitPoints.map((point) => ({
            Point: point.name,
            Sign: point.sign,
            Degree: point.degreeInSign.toFixed(4),
            Speed: point.longitudeSpeed?.toFixed(4),
            Retrograde: point.retrograde,
        })),
    );

    // 5. Assemble natal bodies
    const natalBodies = [
        ...natalChart.planets,
        ...Object.entries(natalChart.angles).map(([name, angle]) => ({
            name:
                name === "imumCoeli"
                    ? "IC"
                    : name.charAt(0).toUpperCase() + name.slice(1),
            longitude: angle.longitude,
            longitudeSpeed: angle.longitudeSpeed,
        })),
        ...natalChart.points,
    ].map((body) => ({
        name: body.name,
        longitude: body.longitude,
        longitudeSpeed: body.longitudeSpeed,
    }));

    // 6. Calculate transit-to-natal aspects
    const transitAspects = await calculateTransitAspects(
        transitJulianDay,
        natalBodies,
    );

    console.log("\nTRANSIT-TO-NATAL ASPECTS");

    console.table(
        transitAspects.map((aspect) => ({
            Transit: aspect.body1,
            Aspect: aspect.type,
            Natal: aspect.body2,
            Orb: aspect.orb.toFixed(4),
            Motion: aspect.motion,
        })),
    );
}

main();
