import type { AspectType } from "./aspects";

export type BodyGroup = "luminary" | "planet" | "angle" | "node" | "point";

export interface AspectSettings {
    enabledAspects: AspectType[];

    // Default maximum orb for each aspect
    orbs: Record<AspectType, number>;

    // Optional orb overrides for specific body-group combinations
    bodyPairOrbs: Partial<Record<string, Partial<Record<AspectType, number>>>>;

    // Pairs that should never appear in the results
    excludedPairs: string[];
}

export const DEFAULT_ASPECT_SETTINGS: AspectSettings = {
    enabledAspects: ["Conjunction", "Sextile", "Square", "Trine", "Opposition"],

    orbs: {
        Conjunction: 8,
        Sextile: 6,
        Square: 8,
        Trine: 8,
        Opposition: 8,
    },

    bodyPairOrbs: {},

    excludedPairs: [
        "Ascendant|Descendant",
        "Midheaven|IC",
        "Mean North Node|South Node",
    ],
};

// Assign each chart body to a category
export function getBodyGroup(name: string): BodyGroup {
    if (name === "Sun" || name === "Moon") {
        return "luminary";
    }

    if (
        [
            "Mercury",
            "Venus",
            "Mars",
            "Jupiter",
            "Saturn",
            "Uranus",
            "Neptune",
            "Pluto",
        ].includes(name)
    ) {
        return "planet";
    }

    if (["Ascendant", "Descendant", "Midheaven", "IC"].includes(name)) {
        return "angle";
    }

    if (["Mean North Node", "South Node"].includes(name)) {
        return "node";
    }

    return "point";
}

// Create a consistent key regardless of body order
export function getBodyPairKey(body1: string, body2: string): string {
    return [body1, body2].sort().join("|");
}
