import { useEffect, useMemo, useState } from "react";
import { AllArcsBehavior, ArcLocation } from "../../../types";
import { buildAllArcs } from "../../../utils/arcs";

export interface AllArcsStaticMeshProps {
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
const AllArcsStaticMesh = ({
  flights,
  color,
  radius,
  behavior,
}: AllArcsStaticMeshProps) => {
  // Single opacity state shared by all arcs
  const [opacity, setOpacity] = useState(!behavior ? 1 : 0);

  useEffect(() => {
    if (behavior === "flicker") {
      let elapsed = 0;
      const flickerInterval = 100;
      const totalDuration = 1000;
      const intervalId = setInterval(() => {
        elapsed += flickerInterval;
        setOpacity(Math.random() < 0.5 ? 0 : 1);

        if (elapsed >= totalDuration) {
          clearInterval(intervalId);
          setOpacity(1);
        }
      }, flickerInterval);

      return () => clearInterval(intervalId);
    } else if (behavior === "smooth") {
      let frameId: number | null = null;
      const startTime = performance.now();
      const duration = 1000;

      const animate = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);
        setOpacity(t);

        if (t < 1) {
          frameId = requestAnimationFrame(animate);
        }
      };

      frameId = requestAnimationFrame(animate);
      return () => {
        if (frameId) cancelAnimationFrame(frameId);
      };
    } else {
      setOpacity(1);
    }
  }, [behavior]);

  // Precompute the geometries
  const arcGeometries = useMemo(() => {
    return flights.map((flight) => {
      return buildAllArcs(
        flight.start.lat,
        flight.start.lon,
        flight.end.lat,
        flight.end.lon,
        radius
      );
    });
  }, [flights, radius]);

  return (
    <>
      {arcGeometries.map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <meshBasicMaterial color={color} transparent opacity={opacity} />
        </mesh>
      ))}
    </>
  );
};

export default AllArcsStaticMesh;
