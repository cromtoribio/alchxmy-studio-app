import swe from "swisseph-v2";
import { getZodiacPosition } from "../astronomy/zodiac";
import { calculateAspects, type AspectBody, type ChartAspect } from "./aspects";

swe.swe_set_ephe_path("./ephe");

export interface PlanetaryPosition {
    julianDay: number;
    longitude: number;
    latitude: number;
    longitudeSpeed: number;
    sign: string;
    signIndex: number;
    degreeInSign: number;
    house: number;
    retrograde: boolean;
}

export type Planet =
    | "Sun"
    | "Moon"
    | "Mercury"
    | "Venus"
    | "Mars"
    | "Jupiter"
    | "Saturn"
    | "Uranus"
    | "Neptune"
    | "Pluto";

export interface BirthData {
    date: Date;
    latitude: number;
    longitude: number;
    houseSystem: "E";
}

export interface ChartAngle {
    longitude: number;
    longitudeSpeed?: number;
    sign: string;
    signIndex: number;
    degreeInSign: number;
}

export interface ChartPoint extends ChartAngle {
    name: string;
    latitude?: number;
    longitudeSpeed?: number;
    retrograde?: boolean;
    house?: number;
}

export interface HouseCusp extends ChartAngle {
    house: number;
}

export interface NatalChart {
    julianDay: number;
    birthData: BirthData;
    planets: PlanetaryPosition[];
    angles: {
        ascendant: ChartAngle;
        descendant: ChartAngle;
        midheaven: ChartAngle;
        imumCoeli: ChartAngle;
    };
    houses: HouseCusp[];
    points: ChartPoint[];
    aspects: ChartAspect[];
}

const PLANET_CONSTANTS = {
    Sun: swe.SE_SUN,
    Moon: swe.SE_MOON,
    Mercury: swe.SE_MERCURY,
    Venus: swe.SE_VENUS,
    Mars: swe.SE_MARS,
    Jupiter: swe.SE_JUPITER,
    Saturn: swe.SE_SATURN,
    Uranus: swe.SE_URANUS,
    Neptune: swe.SE_NEPTUNE,
    Pluto: swe.SE_PLUTO,
};

export function toJulianDay(date: Date): number {
    if (Number.isNaN(date.getTime())) {
        throw new Error("Invalid birth date.");
    }

    const decimalHour =
        date.getUTCHours() +
        date.getUTCMinutes() / 60 +
        date.getUTCSeconds() / 3600 +
        date.getUTCMilliseconds() / 3600000;

    return swe.swe_julday(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate(),
        decimalHour,
        swe.SE_GREG_CAL,
    );
}

function toChartAngle(longitude: number): ChartAngle {
    const position = getZodiacPosition(longitude);

    return {
        longitude: position.longitude,
        sign: position.sign,
        signIndex: position.signIndex,
        degreeInSign: position.degreeInSign,
    };
}

function getHouseNumber(longitude: number, houses: HouseCusp[]): number {
    const normalizedLongitude = ((longitude % 360) + 360) % 360;

    for (let index = 0; index < houses.length; index++) {
        const currentCusp = houses[index].longitude;

        const nextCusp = houses[(index + 1) % houses.length].longitude;

        const distanceToNext = (nextCusp - currentCusp + 360) % 360;

        const distanceFromCurrent =
            (normalizedLongitude - currentCusp + 360) % 360;

        if (distanceFromCurrent < distanceToNext) {
            return index + 1;
        }
    }

    throw new Error(`Could not determine house for longitude ${longitude}.`);
}

function calculateChartPoint(
    name: string,
    pointId: number,
    julianDay: number,
    flags: number,
): Promise<ChartPoint> {
    return new Promise((resolve, reject) => {
        swe.swe_calc_ut(julianDay, pointId, flags, (result: any) => {
            if (result.error) {
                reject(new Error(`${name}: ${result.error}`));
                return;
            }

            const position = toChartAngle(result.longitude);

            resolve({
                name,
                ...position,
                latitude: result.latitude,
                longitudeSpeed: result.longitudeSpeed,
                retrograde: result.longitudeSpeed < 0,
                house: result.house, // Placeholder, will be calculated later
            });
        });
    });
}

function calculatePlanet(
    planet: Planet,
    julianDay: number,
    houses: HouseCusp[],
): Promise<PlanetaryPosition> {
    return new Promise((resolve, reject) => {
        const flags = swe.SEFLG_SPEED | swe.SEFLG_MOSEPH;

        swe.swe_calc_ut(
            julianDay,
            PLANET_CONSTANTS[planet],
            flags,
            (result: any) => {
                if (result.error) {
                    reject(new Error(`${planet}: ${result.error}`));
                    return;
                }

                const position = toChartAngle(result.longitude);

                resolve({
                    name: planet,
                    julianDay,
                    longitude: position.longitude,
                    latitude: result.latitude,
                    longitudeSpeed: result.longitudeSpeed,
                    sign: position.sign,
                    signIndex: position.signIndex,
                    degreeInSign: position.degreeInSign,
                    retrograde: result.longitudeSpeed < 0,
                    house: getHouseNumber(result.longitude, houses),
                });
            },
        );
    });
}

function calculateTransitPlanet(
    planet: Planet,
    julianDay: number,
): Promise<PlanetaryPosition> {
    return new Promise((resolve, reject) => {
        const flags = swe.SEFLG_SPEED | swe.SEFLG_MOSEPH;

        swe.swe_calc_ut(
            julianDay,
            PLANET_CONSTANTS[planet],
            flags,
            (result: any) => {
                if (result.error) {
                    reject(new Error(`${planet}: ${result.error}`));
                    return;
                }

                const position = toChartAngle(result.longitude);

                resolve({
                    name: planet,
                    julianDay,
                    longitude: position.longitude,
                    latitude: result.latitude,
                    longitudeSpeed: result.longitudeSpeed,
                    sign: position.sign,
                    signIndex: position.signIndex,
                    degreeInSign: position.degreeInSign,
                    retrograde: result.longitudeSpeed < 0,
                    house: 0,
                });
            },
        );
    });
}

export async function calculateTransitPlanets(
    julianDay: number,
): Promise<PlanetaryPosition[]> {
    const planets: Planet[] = [
        "Sun",
        "Moon",
        "Mercury",
        "Venus",
        "Mars",
        "Jupiter",
        "Saturn",
        "Uranus",
        "Neptune",
        "Pluto",
    ];

    return Promise.all(
        planets.map((planet) => calculateTransitPlanet(planet, julianDay)),
    );
}

export async function calculateTransitPoints(
    julianDay: number,
): Promise<ChartPoint[]> {
    const meanNodeFlags = swe.SEFLG_SPEED | swe.SEFLG_MOSEPH;

    const chironFlags = swe.SEFLG_SPEED | swe.SEFLG_SWIEPH;

    const [northNode, lilith, chiron] = await Promise.all([
        calculateChartPoint(
            "Mean North Node",
            swe.SE_MEAN_NODE,
            julianDay,
            meanNodeFlags,
        ),

        calculateChartPoint(
            "Mean Black Moon Lilith",
            swe.SE_MEAN_APOG,
            julianDay,
            meanNodeFlags,
        ),

        calculateChartPoint("Chiron", swe.SE_CHIRON, julianDay, chironFlags),
    ]);

    const southNodeLongitude = (northNode.longitude + 180) % 360;

    const southNode: ChartPoint = {
        name: "South Node",
        ...toChartAngle(southNodeLongitude),
        longitudeSpeed: northNode.longitudeSpeed,
        retrograde: northNode.retrograde,
    };

    return [northNode, southNode, lilith, chiron];
}

function calculateHouses(
    julianDay: number,
    latitude: number,
    longitude: number,
    houseSystem: string,
): Promise<{
    ascendant: ChartAngle;
    midheaven: ChartAngle;
    vertex: ChartAngle;
    houses: HouseCusp[];
}> {
    return new Promise((resolve, reject) => {
        const timeStep = 0.001;

        // Calculate signed angular movement, accounting for 360° wraparound.
        function getAngularSpeed(current: number, future: number): number {
            const difference = ((future - current + 540) % 360) - 180;

            return difference / timeStep;
        }

        // First calculate the angles at the birth time.
        swe.swe_houses(
            julianDay,
            latitude,
            longitude,
            houseSystem,
            (result: any) => {
                if (result.error) {
                    reject(new Error(`House calculation: ${result.error}`));
                    return;
                }

                // Calculate the angles again 86.4 seconds later.
                swe.swe_houses(
                    julianDay + timeStep,
                    latitude,
                    longitude,
                    houseSystem,
                    (futureResult: any) => {
                        if (futureResult.error) {
                            reject(
                                new Error(
                                    `Future house calculation: ${futureResult.error}`,
                                ),
                            );
                            return;
                        }

                        const ascendant = toChartAngle(result.ascendant);
                        const midheaven = toChartAngle(result.mc);
                        const vertex = toChartAngle(result.vertex);

                        const futureAscendant = toChartAngle(
                            futureResult.ascendant,
                        );

                        const futureMidheaven = toChartAngle(futureResult.mc);

                        const futureVertex = toChartAngle(futureResult.vertex);

                        resolve({
                            ascendant: {
                                ...ascendant,
                                longitudeSpeed: getAngularSpeed(
                                    ascendant.longitude,
                                    futureAscendant.longitude,
                                ),
                            },

                            midheaven: {
                                ...midheaven,
                                longitudeSpeed: getAngularSpeed(
                                    midheaven.longitude,
                                    futureMidheaven.longitude,
                                ),
                            },

                            vertex: {
                                ...vertex,
                                longitudeSpeed: getAngularSpeed(
                                    vertex.longitude,
                                    futureVertex.longitude,
                                ),
                            },

                            houses: result.house.map(
                                (cusp: number, index: number) => ({
                                    house: index + 1,
                                    ...toChartAngle(cusp),
                                }),
                            ),
                        });
                    },
                );
            },
        );
    });
}

export async function calculateNatalChart(
    birthData: BirthData,
): Promise<NatalChart> {
    const { date, latitude, longitude, houseSystem } = birthData;

    if (latitude < -90 || latitude > 90) {
        throw new Error("Latitude must be between -90 and 90.");
    }

    if (longitude < -180 || longitude > 180) {
        throw new Error("Longitude must be between -180 and 180.");
    }

    const julianDay = toJulianDay(date);

    // Calculate houses and angles
    const houseData = await calculateHouses(
        julianDay,
        latitude,
        longitude,
        houseSystem,
    );

    // Calculate the ten planets and their house placements
    const planets = await Promise.all(
        (Object.keys(PLANET_CONSTANTS) as Planet[]).map((planet) =>
            calculatePlanet(planet, julianDay, houseData.houses),
        ),
    );

    const ascendant = houseData.ascendant;

    const descendant: ChartAngle = {
        ...toChartAngle(ascendant.longitude + 180),
        longitudeSpeed: ascendant.longitudeSpeed,
    };

    const imumCoeli: ChartAngle = {
        ...toChartAngle(houseData.midheaven.longitude + 180),
        longitudeSpeed: houseData.midheaven.longitudeSpeed,
    };

    // Calculation flags
    const moshierFlags = swe.SEFLG_SPEED | swe.SEFLG_MOSEPH;
    const swissFlags = swe.SEFLG_SPEED | swe.SEFLG_SWIEPH;

    // Calculate additional astronomical points
    const [northNode, lilith, chiron] = await Promise.all([
        calculateChartPoint(
            "Mean North Node",
            swe.SE_MEAN_NODE,
            julianDay,
            moshierFlags,
        ),

        calculateChartPoint(
            "Mean Black Moon Lilith",
            swe.SE_MEAN_APOG,
            julianDay,
            moshierFlags,
        ),

        calculateChartPoint("Chiron", swe.SE_CHIRON, julianDay, swissFlags),
    ]);

    // South Node is exactly opposite the North Node
    const southNode: ChartPoint = {
        name: "South Node",
        ...toChartAngle(northNode.longitude + 180),
        latitude: 0,
        longitudeSpeed: northNode.longitudeSpeed,
        retrograde: northNode.retrograde,
    };

    // Determine whether the Sun is above the horizon
    const sun = planets.find((planet) => planet.name === "Sun");
    const moon = planets.find((planet) => planet.name === "Moon");

    if (!sun || !moon) {
        throw new Error("Sun or Moon calculation is missing.");
    }

    const distanceFromDescendant =
        (sun.longitude - descendant.longitude + 360) % 360;

    const isDayChart = distanceFromDescendant <= 180;

    // Calculate Part of Fortune
    const fortuneLongitude = isDayChart
        ? ascendant.longitude + moon.longitude - sun.longitude
        : ascendant.longitude + sun.longitude - moon.longitude;

    const partOfFortune: ChartPoint = {
        name: "Part of Fortune",
        ...toChartAngle(fortuneLongitude),
        longitudeSpeed: isDayChart
            ? ascendant.longitudeSpeed! +
              moon.longitudeSpeed -
              sun.longitudeSpeed
            : ascendant.longitudeSpeed! +
              sun.longitudeSpeed -
              moon.longitudeSpeed,
    };

    // Assemble chart points
    const points: ChartPoint[] = [
        northNode,
        southNode,
        lilith,
        chiron,
        {
            name: "Vertex",
            ...houseData.vertex,
            house: getHouseNumber(houseData.vertex.longitude, houseData.houses),
        },
        {
            ...partOfFortune,
            house: getHouseNumber(partOfFortune.longitude, houseData.houses),
        },
    ].map((point) => ({
        ...point,
        house: getHouseNumber(point.longitude, houseData.houses),
    }));

    const aspectBodies: AspectBody[] = [
        ...planets.map((planet) => ({
            name: planet.name,
            longitude: planet.longitude,
            longitudeSpeed: planet.longitudeSpeed,
        })),

        {
            name: "Ascendant",
            longitude: ascendant.longitude,
            longitudeSpeed: ascendant.longitudeSpeed,
        },
        {
            name: "Descendant",
            longitude: descendant.longitude,
            longitudeSpeed: descendant.longitudeSpeed,
        },
        {
            name: "Midheaven",
            longitude: houseData.midheaven.longitude,
            longitudeSpeed: houseData.midheaven.longitudeSpeed,
        },
        {
            name: "IC",
            longitude: imumCoeli.longitude,
            longitudeSpeed: imumCoeli.longitudeSpeed,
        },

        ...points.map((point) => ({
            name: point.name,
            longitude: point.longitude,
            longitudeSpeed: point.longitudeSpeed,
        })),
    ];

    const aspects = calculateAspects(aspectBodies);

    return {
        julianDay,
        birthData,
        planets,
        angles: {
            ascendant,
            descendant,
            midheaven: houseData.midheaven,
            imumCoeli,
        },
        houses: houseData.houses,
        points,
        aspects,
    };
}
