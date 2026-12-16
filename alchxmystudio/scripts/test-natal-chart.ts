import { calculateNatalChart } from "../lib/astronomy-AI/ephemeris";

async function main() {
    const chart = await calculateNatalChart({
        date: new Date("1997-01-25T15:53:00Z"),
        latitude: 37.8715,
        longitude: -122.273,
        houseSystem: "E",
    });

    console.log("\nNATAL CHART");
    console.log("====================");

    console.log("\nPLANETS");
    console.log("====================");

    chart.planets.forEach((planet) => {
        console.log(
            `${planet.name}: ${planet.sign} ${planet.degreeInSign.toFixed(4)}° | House ${planet.house}`,
        );
    });

    console.log("\nANGLES");

    console.log("Ascendant:", chart.angles.ascendant);
    console.log("Descendant:", chart.angles.descendant);
    console.log("Midheaven:", chart.angles.midheaven);
    console.log("IC:", chart.angles.imumCoeli);

    console.log("\nHOUSE CUSPS");

    for (const house of chart.houses) {
        console.log(
            `House ${house.house}: ${house.sign} ${house.degreeInSign.toFixed(4)}°`,
        );
    }

    console.log("\nADDITIONAL CHART POINTS");
    console.log("=======================");

    chart.points.forEach((point) => {
        console.log(`${point.name}: ${point.sign} ${point.degreeInSign}° `);
    });

    console.log("\nPOINT HOUSES");
    console.log("=======================");

    chart.points.forEach((point) => {
        console.log(`${point.name}: House ${point.house}`);
    });

    console.log("\nMAJOR ASPECTS");
    console.log("=======================");

    chart.aspects.forEach((aspect) => {
        const motion =
            aspect.applying === undefined
                ? "Motion unknown"
                : aspect.applying
                  ? "Applying"
                  : "Separating";

        console.log(
            `${aspect.body1} ${aspect.type} ${aspect.body2} | ` +
                `Angle: ${aspect.actualAngle.toFixed(4)}° | ` +
                `Orb: ${aspect.orb.toFixed(4)}° | ${aspect.motion}`,
        );
    });
}

main().catch(console.error);
