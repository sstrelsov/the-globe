export interface BaseSphereProps {
  radius: number;
  color: string;
  emissive: string;
  emissiveIntensity: number;
  shininess: number;
  specular: string;
}

const BaseSphere = ({
  radius,
  color,
  emissive,
  emissiveIntensity,
  shininess,
  specular,
}: BaseSphereProps) => {
  return (
    <mesh>
      <sphereGeometry args={[radius, 128, 128]} />
      <meshPhongMaterial
        color={color}
        emissive={emissive}
        shininess={shininess}
        emissiveIntensity={emissiveIntensity}
        specular={specular}
      />
    </mesh>
  );
};

export default BaseSphere;
