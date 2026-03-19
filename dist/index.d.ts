import * as react_jsx_runtime from 'react/jsx-runtime';
import { RefObject } from 'react';
import * as THREE from 'three';

interface Coordinates {
    /**
     * Latitude in degrees.
     */
    lat: number;
    /**
     * Longitude in degrees.
     */
    lon: number;
}
interface ArcLocation {
    /**
     * Start location of the arc.
     */
    start: CityLocation;
    /**
     * End location of the arc.
     */
    end: CityLocation;
    /**
     * Unique ID for this arc.
     */
    id: string;
}
interface CityLocation {
    lat: number;
    lon: number;
    name?: string;
    iso?: string;
}
interface DotInfo {
    x: number;
    y: number;
    z: number;
    countryName: string;
    isoA3: string;
}
/**
 * Defines the animation behavior for arcs:
 * - `"flicker"`: Old-timey rapid opacity toggling for 1 second.
 * - `"smooth"`: Modern fade from 0 to 1 over 1 second.
 * - `undefined`: Static full-opacity arcs with no animation.
 */
type AllArcsBehavior = "flicker" | "smooth" | undefined;
type OnAllArcsDoneBehavior = "persist" | "remove" | "reset";

interface EarthSceneProps {
    arcs?: ArcLocation[];
    enableHelpers?: boolean;
    focusIso?: string;
    spotlightCountries?: string[];
    spotlightCities?: CityLocation[];
    spotlightMiles?: CityLocation[];
}
/**
 * A top-level 3D Earth component that:
 * - Sets up a Three.js Canvas with OrbitControls and performance stats.
 * - Renders the `Globe` component and optional post-processing (ManualBloom).
 */
declare const EarthScene: ({ arcs, enableHelpers, focusIso, spotlightCities, spotlightCountries, spotlightMiles, }: EarthSceneProps) => react_jsx_runtime.JSX.Element;

interface SceneHelpersProps {
    axesHelperRef: RefObject<THREE.AxesHelper | null>;
    cameraRef: RefObject<THREE.Camera | null>;
}
declare const SceneHelpers: ({ axesHelperRef, cameraRef }: SceneHelpersProps) => react_jsx_runtime.JSX.Element;

interface AtmosphereProps {
    radius: number;
    scaleFactor: number;
    color: string;
    power: number;
    intensity: number;
    opacity: number;
}
/**
 * A spherical atmosphere around a planet.
 *
 * @param radius the radius of the sphere that the atmosphere is on
 * @param scaleFactor the scale factor of the atmosphere relative to the sphere
 * @param color the color of the atmosphere
 * @param power the power of the atmosphere: higher values make the atmosphere more visible
 * @param intensity the intensity of the atmosphere: higher values make the atmosphere brighter
 * @param opacity the opacity of the atmosphere: higher values make the atmosphere more transparent
 * @returns a THREE.js mesh representing the atmosphere
 */
declare const Atmosphere: ({ radius, scaleFactor, color, power, intensity, opacity, }: AtmosphereProps) => react_jsx_runtime.JSX.Element;

interface BaseSphereProps {
    radius: number;
    color: string;
    emissive: string;
    emissiveIntensity: number;
    shininess: number;
    specular: string;
}
declare const BaseSphere: ({ radius, color, emissive, emissiveIntensity, shininess, specular, }: BaseSphereProps) => react_jsx_runtime.JSX.Element;

interface CityMarkersProps {
    cities: CityLocation[];
    radius: number;
    color?: string;
    markerSize?: number;
}
declare const CityMarkers: ({ cities, radius, color, markerSize, }: CityMarkersProps) => react_jsx_runtime.JSX.Element;

interface LandDotsProps {
    dots: DotInfo[];
    spotlightCountries?: string[];
    pointSize: number;
    dotColor: string;
    highlightColor: string;
    shape?: "hexagon" | "octagon";
    edgeFadeStart?: number;
    edgeFadeEnd?: number;
}
declare const LandDots: ({ dots, spotlightCountries, pointSize, dotColor, highlightColor, edgeFadeStart, edgeFadeEnd, }: LandDotsProps) => react_jsx_runtime.JSX.Element | null;

interface ArcGroupProps {
    /**
     * Array of start/end coords or city stops.
     * In "showAll" mode, we draw arcs from locationArray.
     * In "freeMode" (infinite random) mode, we treat these as potential arcs.
     */
    locationArray: ArcLocation[];
    /** Arc color. */
    color: string;
    /** Earth radius (used by child Arc). */
    radius: number;
    /**
     * Duration (in ms) of the arc animation.
     */
    animationDuration?: number;
    /**
     * If true, arcs continue infinitely in random order.
     * If false, they all appear at once.
     */
    freeMode?: boolean;
    /**
     * If arcs are partially complete, do we keep them in the scene or remove them?
     */
    onProgressPersist?: boolean;
}
declare function ArcGroup({ locationArray, color, radius, animationDuration, freeMode, onProgressPersist, }: ArcGroupProps): react_jsx_runtime.JSX.Element;

interface AllArcsStaticMeshProps {
    /**
     * Array of flight arc locations with start and end coordinates.
     */
    flights: ArcLocation[];
    /**
     * Base color of the arcs.
     */
    color: string;
    /**
     * Radius of the sphere on which the arcs are drawn.
     */
    radius: number;
    /**
     * Animation behavior for the arcs.
     */
    behavior?: AllArcsBehavior;
}
/**
 * `AllArcsStaticMesh` renders multiple arcs as static or animated meshes.
 * - Animates opacity based on the specified `behavior`.
 * - Generates arc geometries dynamically for each flight in the `flights` array.
 */
declare const AllArcsStaticMesh: ({ flights, color, radius, behavior, }: AllArcsStaticMeshProps) => react_jsx_runtime.JSX.Element;

declare const EARTH_RADIUS = 150;
declare const MAX_ZOOMED_OUT = 600;

/**
 * Convert latitude & longitude to a THREE.Vector3 on a sphere.
 * @param lat   latitude in degrees
 * @param lon   longitude in degrees
 * @param radius sphere radius
 */
declare const latLongToVector3: (lat: number, lon: number, radius: number) => THREE.Vector3;
/**
 * buildFullArcGeometry
 *
 * Creates a THREE.TubeGeometry for a 3D arc using the same
 * cubic-bezier control logic that your animated ArcLight uses.
 */
declare const buildAllArcs: (startLat: number, startLon: number, endLat: number, endLon: number, radius: number) => THREE.TubeGeometry;
/**
 * Converts an ordered list of city stops [C0, C1, C2, ... Cn]
 * into [Arc(C0->C1), Arc(C1->C2), ..., Arc(Cn-1->Cn)].
 */
declare const getArcsFromLegs: (legs: CityLocation[]) => ArcLocation[];
/**
 * Each arc has start + end city.
 * We want to produce [Arc0.start, Arc0.end, Arc1.end, Arc2.end, ...].
 */
declare const getArcCities: (arcs: ArcLocation[]) => CityLocation[];

interface GetCountryCentroidProps {
    isoA3: string;
    dots: DotInfo[];
}
/**
 * Given an ISO code and an array of DotInfo,
 * compute the average (x, y, z) of all dots for that ISO.
 */
declare const getCountryCentroid: ({ isoA3, dots, }: GetCountryCentroidProps) => THREE.Vector3 | null;

declare const BREAKPOINTS: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    "2xl": number;
};
type TailwindBreakpoint = keyof typeof BREAKPOINTS;
/**
 * Usage:
 *   const isLargeUp = useAtOrAboveBreakpoint("lg");
 *   // returns true if window width >= 1024
 */
declare const useAtOrAboveBreakpoint: (breakpoint: TailwindBreakpoint) => boolean;

/**
 * A simple custom hook to fetch DotInfo[] from a given URL.
 */
declare function useLandDotsData(jsonUrl: string): {
    dots: DotInfo[];
    isLoading: boolean;
};

export { type AllArcsBehavior, AllArcsStaticMesh, ArcGroup, type ArcLocation, Atmosphere, BaseSphere, type CityLocation, CityMarkers, type Coordinates, type DotInfo, EARTH_RADIUS, EarthScene, LandDots, MAX_ZOOMED_OUT, type OnAllArcsDoneBehavior, SceneHelpers, buildAllArcs, getArcCities, getArcsFromLegs, getCountryCentroid, latLongToVector3, useAtOrAboveBreakpoint, useLandDotsData };
