import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface ArcLandingEffectProps {
  position: THREE.Vector3;
  color: string;
  onDone?: () => void;
}

const LandingEffect = ({ position, color, onDone }: ArcLandingEffectProps) => {
  const groupRef = useRef<THREE.Group>(null!);

  const dotRef = useRef<THREE.Mesh>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);

  const BASE_RADIUS = 1.5;
  const FINAL_SCALE = 1.3;

  const [dotScale, setDotScale] = useState(0);
  const [ringScale, setRingScale] = useState(0);
  const [ringOpacity, setRingOpacity] = useState(1);

  // Orient the group's +Z axis toward the point on the globe
  useEffect(() => {
    if (position.lengthSq() === 0) return;
    const normal = position.clone().normalize();
    const zAxis = new THREE.Vector3(0, 0, 1);
    const quat = new THREE.Quaternion().setFromUnitVectors(zAxis, normal);
    groupRef.current.quaternion.copy(quat);
  }, [position]);

  useFrame(() => {
    const newDotScale = dotScale + (1 - dotScale) * 0.06;
    setDotScale(newDotScale);

    const newRingScale = ringScale + (1 - ringScale) * 0.06;
    setRingScale(newRingScale);

    const newOpacity = 1 - newRingScale;
    setRingOpacity(newOpacity);

    if (newRingScale > 0.98) {
      onDone?.();
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Dot (solid circle) */}
      <mesh
        ref={dotRef}
        scale={[
          dotScale * FINAL_SCALE,
          dotScale * FINAL_SCALE,
          dotScale * FINAL_SCALE,
        ]}
      >
        <circleGeometry args={[BASE_RADIUS, 64]} />
        <meshBasicMaterial color={color} transparent opacity={1} />
      </mesh>

      <mesh
        ref={ringRef}
        scale={[
          ringScale * FINAL_SCALE,
          ringScale * FINAL_SCALE,
          ringScale * FINAL_SCALE,
        ]}
      >
        <ringGeometry args={[5, 6, 64]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={ringOpacity}
          side={THREE.DoubleSide}
          depthTest={true}
        />
      </mesh>
    </group>
  );
};

export default LandingEffect;
