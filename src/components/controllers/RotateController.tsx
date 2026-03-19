import { useFrame } from "@react-three/fiber";
import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useDrag } from "react-use-gesture";
import * as THREE from "three";

const LERP_FACTOR = 0.05;

// We define an interface for methods we expose via ref
export interface RotateControllerHandle {
  // Programmatic way to animate globe rotation (e.g. focusing on a country)
  animateToRotation: (x: number, y: number, z: number) => void;
}

interface RotateControllerProps {
  children: React.ReactNode;
  rotationSpeed?: number; // auto-rotation speed
}

/**
 * A "physical globe" approach:
 * - The user can click-drag the globe to spin it.
 * - We can also programmatically rotate to a certain Euler angle.
 */
const RotateController = forwardRef<
  RotateControllerHandle,
  RotateControllerProps
>(function RotateController({ children, rotationSpeed = 0.02 }, ref) {
  const groupRef = useRef<THREE.Group>(null);
  const currentRotation = useRef(new THREE.Euler(0, 0, 0));
  const targetRotation = useRef(new THREE.Euler(0, 0, 0));

  const [isDragging, setIsDragging] = useState(false);

  // Expose an imperative handle so other components can programmatically rotate this group
  useImperativeHandle(ref, () => ({
    animateToRotation: (x: number, y: number, z: number) => {
      targetRotation.current.set(x, y, z);
    },
  }));

  // Use react-use-gesture to handle drag -> spin the globe
  const bind = useDrag(({ delta: [dx, dy], active }) => {
    setIsDragging(active);

    if (active) {
      const factor = 0.005;
      targetRotation.current.x += dy * factor;
      targetRotation.current.y += dx * factor;

      // Clamp vertical rotation to prevent flipping
      targetRotation.current.x = THREE.MathUtils.clamp(
        targetRotation.current.x,
        -Math.PI / 2,
        Math.PI / 2
      );
    }
  });

  // Auto-rotate + lerp towards target
  useFrame((_, delta) => {
    if (!isDragging) {
      targetRotation.current.y += rotationSpeed * delta;
    }

    currentRotation.current.x = THREE.MathUtils.lerp(
      currentRotation.current.x,
      targetRotation.current.x,
      LERP_FACTOR
    );
    currentRotation.current.y = THREE.MathUtils.lerp(
      currentRotation.current.y,
      targetRotation.current.y,
      LERP_FACTOR
    );
    currentRotation.current.z = THREE.MathUtils.lerp(
      currentRotation.current.z,
      targetRotation.current.z,
      LERP_FACTOR
    );

    if (groupRef.current) {
      groupRef.current.rotation.set(
        currentRotation.current.x,
        currentRotation.current.y,
        currentRotation.current.z
      );
    }
  });

  return (
    <group ref={groupRef} {...(bind() as any)}>
      {children}
    </group>
  );
});

export default RotateController;
