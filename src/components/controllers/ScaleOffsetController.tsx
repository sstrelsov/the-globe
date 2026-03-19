import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import useAtOrAboveBreakpoint from "../../utils/breakpoint";

const INITIAL_EARTH_SCALE = 0.55; // To allow time for the globe to load
const FULL_EARTH_SCALE = 1;
const FOUR_FIFTHS_EARTH_SCALE = 0.8;
const SEVEN_TENTHS_EARTH_SCALE = 0.7;
const THREE_FIFTHS_EARTH_SCALE = 0.6;

const LERP_FACTOR = 0.05;

interface SceneScaleAndOffsetsProps {
  children: React.ReactNode;
}

/**
 * This component smoothly animates:
 * (1) The camera's view offset
 * (2) The global scale of its children
 */
const ScaleOffsetController = ({ children }: SceneScaleAndOffsetsProps) => {
  const { camera, size } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  const isXsUp = useAtOrAboveBreakpoint("xs");
  const isSmUp = useAtOrAboveBreakpoint("sm");
  const isMdUp = useAtOrAboveBreakpoint("md");
  const isLgUp = useAtOrAboveBreakpoint("lg");
  const isXLUp = useAtOrAboveBreakpoint("xl");

  // Camera offset refs
  const offsetXRef = useRef(0);
  const offsetYRef = useRef(0);
  const targetOffsetXRef = useRef(0);
  const targetOffsetYRef = useRef(0);

  useEffect(() => {
    targetOffsetXRef.current = isLgUp ? size.width * 0.2 : 0;
    targetOffsetYRef.current = isSmUp ? 0 : size.height * 0.07;
  }, [size, isXLUp, isSmUp, isLgUp]);

  // Decide target scale from breakpoints
  let targetScale = FULL_EARTH_SCALE;
  if (isXLUp) {
    targetScale = FULL_EARTH_SCALE;
  } else if (isMdUp) {
    targetScale = FOUR_FIFTHS_EARTH_SCALE;
  } else if (isXsUp) {
    targetScale = SEVEN_TENTHS_EARTH_SCALE;
  } else {
    targetScale = THREE_FIFTHS_EARTH_SCALE;
  }

  // Scale refs
  const scaleRef = useRef(INITIAL_EARTH_SCALE);
  const targetScaleRef = useRef(targetScale);
  targetScaleRef.current = targetScale;

  useFrame(() => {
    // Lerp offset
    offsetXRef.current = THREE.MathUtils.lerp(
      offsetXRef.current,
      targetOffsetXRef.current,
      LERP_FACTOR
    );
    offsetYRef.current = THREE.MathUtils.lerp(
      offsetYRef.current,
      targetOffsetYRef.current,
      LERP_FACTOR
    );

    camera.setViewOffset(
      size.width,
      size.height,
      offsetXRef.current,
      offsetYRef.current,
      size.width,
      size.height
    );
    camera.updateProjectionMatrix();

    // Lerp scale
    scaleRef.current = THREE.MathUtils.lerp(
      scaleRef.current,
      targetScaleRef.current,
      LERP_FACTOR
    );
    if (groupRef.current) {
      groupRef.current.scale.setScalar(scaleRef.current);
    }
  });

  return <group ref={groupRef}>{children}</group>;
};

export default ScaleOffsetController;
