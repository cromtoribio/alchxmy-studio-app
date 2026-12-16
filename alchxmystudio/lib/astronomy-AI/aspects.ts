import {
    DEFAULT_ASPECT_SETTINGS,
    getBodyGroup,
    getBodyPairKey,
} from "./aspect-settings";

import type { AspectSettings } from "./aspect-settings";

export type AspectType =
    | "Conjunction"
    | "Sextile"
    | "Square"
    | "Trine"
    | "Opposition";

export interface AspectDefinition {
    type: AspectType;
    angle: number;
    orb: number;
}

export interface AspectBody {
    name: string;
    longitude: number;
    longitudeSpeed?: number;
}

export interface ChartAspect {
    body1: string;
    body2: string;
    type: AspectType;
    exactAngle: number;
    actualAngle: number;
    orb: number;
    motion: "Applying" | "Separating" | "Exact" | "Unknown";
}

export const MAJOR_ASPECTS: AspectDefinition[] = [
    { type: "Conjunction", angle: 0, orb: 8 },
    { type: "Sextile", angle: 60, orb: 6 },
    { type: "Square", angle: 90, orb: 8 },
    { type: "Trine", angle: 120, orb: 8 },
    { type: "Opposition", angle: 180, orb: 8 },
];

function normalizeAngle(angle: number): number {
    return ((angle % 360) + 360) % 360;
}

function getAngularSeparation(longitude1: number, longitude2: number): number {
    const difference = normalizeAngle(longitude2 - longitude1);

    return difference > 180 ? 360 - difference : difference;
}

function getAspectOrb(separation: number, exactAngle: number): number {
    return Math.abs(separation - exactAngle);
}

function getAspectMotion(
    body1: AspectBody,
    body2: AspectBody,
    exactAngle: number,
    currentOrb: number,
): "Applying" | "Separating" | "Exact" | "Unknown" {
    const exactTolerance = 0.000001;

    if (currentOrb <= exactTolerance) {
        return "Exact";
    }

    if (
        body1.longitudeSpeed === undefined ||
        body2.longitudeSpeed === undefined
    ) {
        return "Unknown";
    }

    const timeStep = 0.001;

    const futureLongitude1 = body1.longitude + body1.longitudeSpeed * timeStep;

    const futureLongitude2 = body2.longitude + body2.longitudeSpeed * timeStep;

    const futureSeparation = getAngularSeparation(
        futureLongitude1,
        futureLongitude2,
    );

    const futureOrb = getAspectOrb(futureSeparation, exactAngle);

    if (futureOrb < currentOrb) {
        return "Applying";
    }

    if (futureOrb > currentOrb) {
        return "Separating";
    }

    return "Unknown";
}

export function calculateAspects(
    bodies: AspectBody[],
    settings: AspectSettings = DEFAULT_ASPECT_SETTINGS,
    definitions: AspectDefinition[] = MAJOR_ASPECTS,
): ChartAspect[] {
    const aspects: ChartAspect[] = [];

    for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
            const body1 = bodies[i];
            const body2 = bodies[j];

            // Exclude structurally redundant pairs
            const bodyPairKey = getBodyPairKey(body1.name, body2.name);

            if (settings.excludedPairs.includes(bodyPairKey)) {
                continue;
            }

            const actualAngle = getAngularSeparation(
                body1.longitude,
                body2.longitude,
            );

            // Determine the categories of both bodies
            const group1 = getBodyGroup(body1.name);
            const group2 = getBodyGroup(body2.name);

            const groupPairKey = getBodyPairKey(group1, group2);

            for (const definition of definitions) {
                // Skip disabled aspect types
                if (!settings.enabledAspects.includes(definition.type)) {
                    continue;
                }

                // Use a group-specific orb when configured.
                // Otherwise, use the default orb for this aspect.
                const maxOrb =
                    settings.bodyPairOrbs[groupPairKey]?.[definition.type] ??
                    settings.orbs[definition.type];

                const orb = getAspectOrb(actualAngle, definition.angle);

                if (orb > maxOrb) {
                    continue;
                }

                aspects.push({
                    body1: body1.name,
                    body2: body2.name,
                    type: definition.type,
                    exactAngle: definition.angle,
                    actualAngle,
                    orb,
                    motion: getAspectMotion(
                        body1,
                        body2,
                        definition.angle,
                        orb,
                    ),
                });
            }
        }
    }

    return aspects.sort((a, b) => a.orb - b.orb);
}
