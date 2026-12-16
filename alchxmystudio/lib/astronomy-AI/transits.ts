import { calculateAspects, type AspectBody, type ChartAspect } from "./aspects";
import { DEFAULT_ASPECT_SETTINGS } from "./aspect-settings";
import type { AspectSettings } from "./aspect-settings";
import { calculateTransitPlanets, calculateTransitPoints } from "./ephemeris";

/**
 * Calculates transit-to-natal aspects.
 */
export async function calculateTransitAspects(
    julianDay: number,
    natalBodies: AspectBody[],
    settings: AspectSettings = DEFAULT_ASPECT_SETTINGS,
): Promise<ChartAspect[]> {
    const [transitPlanets, transitPoints] = await Promise.all([
        calculateTransitPlanets(julianDay),
        calculateTransitPoints(julianDay),
    ]);

    const transitingBodies: AspectBody[] = [
        ...transitPlanets,
        ...transitPoints,
    ].map((body) => ({
        name: body.name,
        longitude: body.longitude,
        longitudeSpeed: body.longitudeSpeed,
    }));

    const transitAspects: ChartAspect[] = [];

    for (const transitBody of transitingBodies) {
        for (const natalBody of natalBodies) {
            const aspects = calculateAspects(
                [transitBody, natalBody],
                settings,
            );

            transitAspects.push(...aspects);
        }
    }

    return transitAspects.sort((a, b) => a.orb - b.orb);
}
