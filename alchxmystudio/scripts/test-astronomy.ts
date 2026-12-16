import { calculateTransitPlanets } from "../lib/astronomy-AI/ephemeris";

async function main() {
    const date = new Date("1997-01-25T15:53:00Z");

    const moon = await calculateTransitPlanets("Moon", date);
    const sun = await calculateTransitPlanets("Sun", date);

    console.log("\nMOON");
    console.log(moon);

    console.log("\nSUN");
    console.log(sun);
}

main().catch(console.error);
