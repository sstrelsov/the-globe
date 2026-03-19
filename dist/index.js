// src/components/EarthScene.tsx
import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useRef as useRef9 } from "react";

// src/utils/arcs.ts
import * as THREE from "three";
import { v4 as uuidV4 } from "uuid";
var latLongToVector3 = (lat, lon, radius) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
};
var buildAllArcs = (startLat, startLon, endLat, endLon, radius) => {
  const startVec = latLongToVector3(startLat, startLon, radius);
  const endVec = latLongToVector3(endLat, endLon, radius);
  const midPoint = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
  const distance = startVec.distanceTo(endVec);
  const arcHeight = distance * 1.5;
  midPoint.setLength(midPoint.length() + arcHeight);
  const control1 = new THREE.Vector3().lerpVectors(startVec, midPoint, 0.25);
  const control2 = new THREE.Vector3().lerpVectors(startVec, midPoint, 0.75);
  const curve = new THREE.CubicBezierCurve3(
    startVec,
    control1,
    control2,
    endVec
  );
  return new THREE.TubeGeometry(curve, 64, 0.5, 8, false);
};
var getArcsFromLegs = (legs) => {
  const arcs = [];
  for (let i = 0; i < legs.length - 1; i++) {
    arcs.push({
      start: legs[i],
      end: legs[i + 1],
      id: uuidV4()
    });
  }
  return arcs;
};
var getArcCities = (arcs) => {
  if (arcs.length === 0) return [];
  const cities = [];
  cities.push(arcs[0].start);
  for (let i = 0; i < arcs.length; i++) {
    cities.push(arcs[i].end);
  }
  return cities;
};

// src/utils/breakpoint.ts
import { useEffect, useState } from "react";
var BREAKPOINTS = {
  xs: 320,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536
};
var useAtOrAboveBreakpoint = (breakpoint) => {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    function handleResize() {
      const newMatches = window.innerWidth >= BREAKPOINTS[breakpoint];
      setMatches((old) => {
        if (old !== newMatches) {
          return newMatches;
        }
        return old;
      });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, [breakpoint]);
  return matches;
};
var breakpoint_default = useAtOrAboveBreakpoint;

// src/components/constants.ts
var EARTH_RADIUS = 150;
var MAX_ZOOMED_OUT = 600;

// src/components/controllers/FocusController.tsx
import gsap from "gsap";
import { useEffect as useEffect2 } from "react";
import * as THREE3 from "three";

// src/utils/earthMath.ts
import * as THREE2 from "three";
var getCountryCentroid = ({
  isoA3,
  dots
}) => {
  const countryDots = dots.filter((d) => d.isoA3 === isoA3);
  if (!countryDots.length) return null;
  let sumX = 0, sumY = 0, sumZ = 0;
  for (const d of countryDots) {
    sumX += d.x;
    sumY += d.y;
    sumZ += d.z;
  }
  const count = countryDots.length;
  return new THREE2.Vector3(sumX / count, sumY / count, sumZ / count);
};

// src/components/controllers/FocusController.tsx
import { Fragment, jsx } from "react/jsx-runtime";
var FocusController = ({
  cameraRef,
  controlsRef,
  rotateControllerRef,
  dots,
  children,
  focusIso
}) => {
  const isSmUp = breakpoint_default("sm");
  const DEFAULT_CAM_POS = new THREE3.Vector3(0, 400, 900);
  const FOCUS_CAM_POS = new THREE3.Vector3(0, 150, 400);
  const ORIG_EULER = new THREE3.Euler(0, 0, 0, "XYZ");
  useEffect2(() => {
    if (!focusIso || dots.length === 0) {
      rotateControllerRef.current?.animateToRotation(
        ORIG_EULER.x,
        ORIG_EULER.y,
        ORIG_EULER.z
      );
      if (cameraRef.current) {
        gsap.to(cameraRef.current.position, {
          x: DEFAULT_CAM_POS.x,
          y: DEFAULT_CAM_POS.y,
          z: DEFAULT_CAM_POS.z,
          duration: 1.2,
          ease: "power2.inOut",
          onUpdate: () => controlsRef.current?.update()
        });
      }
      return;
    }
    const centroidVec = getCountryCentroid({ isoA3: focusIso, dots });
    if (!centroidVec) return;
    const point = centroidVec.clone().normalize();
    const targetPos = new THREE3.Vector3(0, 0.5, 1).normalize();
    const quaternion = new THREE3.Quaternion().setFromUnitVectors(
      point,
      targetPos
    );
    const euler = new THREE3.Euler().setFromQuaternion(quaternion, "XYZ");
    rotateControllerRef.current?.animateToRotation(euler.x, euler.y, euler.z);
    if (cameraRef.current) {
      gsap.to(cameraRef.current.position, {
        x: FOCUS_CAM_POS.x,
        y: FOCUS_CAM_POS.y,
        z: FOCUS_CAM_POS.z,
        duration: 1.2,
        ease: "power2.inOut",
        onUpdate: () => controlsRef.current?.update()
      });
    }
  }, [focusIso, dots, rotateControllerRef, cameraRef, controlsRef, isSmUp]);
  return /* @__PURE__ */ jsx(Fragment, { children });
};
var FocusController_default = FocusController;

// src/components/controllers/RotateController.tsx
import { useFrame } from "@react-three/fiber";
import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState as useState2
} from "react";
import { useDrag } from "react-use-gesture";
import * as THREE4 from "three";
import { jsx as jsx2 } from "react/jsx-runtime";
var LERP_FACTOR = 0.05;
var RotateController = forwardRef(function RotateController2({ children, rotationSpeed = 0.02 }, ref) {
  const groupRef = useRef(null);
  const currentRotation = useRef(new THREE4.Euler(0, 0, 0));
  const targetRotation = useRef(new THREE4.Euler(0, 0, 0));
  const [isDragging, setIsDragging] = useState2(false);
  useImperativeHandle(ref, () => ({
    animateToRotation: (x, y, z) => {
      targetRotation.current.set(x, y, z);
    }
  }));
  const bind = useDrag(({ delta: [dx, dy], active }) => {
    setIsDragging(active);
    if (active) {
      const factor = 5e-3;
      targetRotation.current.x += dy * factor;
      targetRotation.current.y += dx * factor;
      targetRotation.current.x = THREE4.MathUtils.clamp(
        targetRotation.current.x,
        -Math.PI / 2,
        Math.PI / 2
      );
    }
  });
  useFrame((_, delta) => {
    if (!isDragging) {
      targetRotation.current.y += rotationSpeed * delta;
    }
    currentRotation.current.x = THREE4.MathUtils.lerp(
      currentRotation.current.x,
      targetRotation.current.x,
      LERP_FACTOR
    );
    currentRotation.current.y = THREE4.MathUtils.lerp(
      currentRotation.current.y,
      targetRotation.current.y,
      LERP_FACTOR
    );
    currentRotation.current.z = THREE4.MathUtils.lerp(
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
  return /* @__PURE__ */ jsx2("group", { ref: groupRef, ...bind(), children });
});
var RotateController_default = RotateController;

// src/components/controllers/ScaleOffsetController.tsx
import { useFrame as useFrame2, useThree } from "@react-three/fiber";
import { useEffect as useEffect3, useRef as useRef2 } from "react";
import * as THREE5 from "three";
import { jsx as jsx3 } from "react/jsx-runtime";
var INITIAL_EARTH_SCALE = 0.55;
var FULL_EARTH_SCALE = 1;
var FOUR_FIFTHS_EARTH_SCALE = 0.8;
var SEVEN_TENTHS_EARTH_SCALE = 0.7;
var THREE_FIFTHS_EARTH_SCALE = 0.6;
var LERP_FACTOR2 = 0.05;
var ScaleOffsetController = ({ children }) => {
  const { camera, size } = useThree();
  const groupRef = useRef2(null);
  const isXsUp = breakpoint_default("xs");
  const isSmUp = breakpoint_default("sm");
  const isMdUp = breakpoint_default("md");
  const isLgUp = breakpoint_default("lg");
  const isXLUp = breakpoint_default("xl");
  const offsetXRef = useRef2(0);
  const offsetYRef = useRef2(0);
  const targetOffsetXRef = useRef2(0);
  const targetOffsetYRef = useRef2(0);
  useEffect3(() => {
    targetOffsetXRef.current = isLgUp ? size.width * 0.2 : 0;
    targetOffsetYRef.current = isSmUp ? 0 : size.height * 0.07;
  }, [size, isXLUp, isSmUp, isLgUp]);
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
  const scaleRef = useRef2(INITIAL_EARTH_SCALE);
  const targetScaleRef = useRef2(targetScale);
  targetScaleRef.current = targetScale;
  useFrame2(() => {
    offsetXRef.current = THREE5.MathUtils.lerp(
      offsetXRef.current,
      targetOffsetXRef.current,
      LERP_FACTOR2
    );
    offsetYRef.current = THREE5.MathUtils.lerp(
      offsetYRef.current,
      targetOffsetYRef.current,
      LERP_FACTOR2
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
    scaleRef.current = THREE5.MathUtils.lerp(
      scaleRef.current,
      targetScaleRef.current,
      LERP_FACTOR2
    );
    if (groupRef.current) {
      groupRef.current.scale.setScalar(scaleRef.current);
    }
    if (!ScaleOffsetController._t || Date.now() - ScaleOffsetController._t > 500) {
      ScaleOffsetController._t = Date.now();
      console.log(`[SOC] scale=${scaleRef.current.toFixed(3)} target=${targetScaleRef.current} camDist=${camera.position.length().toFixed(0)} oX=${offsetXRef.current.toFixed(0)} canvas=${size.width}x${size.height}`);
    }
  });
  return /* @__PURE__ */ jsx3("group", { ref: groupRef, children });
};
var ScaleOffsetController_default = ScaleOffsetController;

// src/components/layers/arcs/ArcGroup.tsx
import { useEffect as useEffect5, useRef as useRef5, useState as useState5 } from "react";
import { v4 as uuidv4 } from "uuid";

// src/components/layers/arcs/ArcLight.tsx
import { useFrame as useFrame4 } from "@react-three/fiber";
import { useMemo, useRef as useRef4, useState as useState4 } from "react";
import * as THREE7 from "three";

// src/components/layers/arcs/LandingEffect.tsx
import { useFrame as useFrame3 } from "@react-three/fiber";
import { useEffect as useEffect4, useRef as useRef3, useState as useState3 } from "react";
import * as THREE6 from "three";
import { jsx as jsx4, jsxs } from "react/jsx-runtime";
var LandingEffect = ({ position, color, onDone }) => {
  const groupRef = useRef3(null);
  const dotRef = useRef3(null);
  const ringRef = useRef3(null);
  const BASE_RADIUS = 1.5;
  const FINAL_SCALE = 1.3;
  const [dotScale, setDotScale] = useState3(0);
  const [ringScale, setRingScale] = useState3(0);
  const [ringOpacity, setRingOpacity] = useState3(1);
  useEffect4(() => {
    if (position.lengthSq() === 0) return;
    const normal = position.clone().normalize();
    const zAxis = new THREE6.Vector3(0, 0, 1);
    const quat = new THREE6.Quaternion().setFromUnitVectors(zAxis, normal);
    groupRef.current.quaternion.copy(quat);
  }, [position]);
  useFrame3(() => {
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
  return /* @__PURE__ */ jsxs("group", { ref: groupRef, position, children: [
    /* @__PURE__ */ jsxs(
      "mesh",
      {
        ref: dotRef,
        scale: [
          dotScale * FINAL_SCALE,
          dotScale * FINAL_SCALE,
          dotScale * FINAL_SCALE
        ],
        children: [
          /* @__PURE__ */ jsx4("circleGeometry", { args: [BASE_RADIUS, 64] }),
          /* @__PURE__ */ jsx4("meshBasicMaterial", { color, transparent: true, opacity: 1 })
        ]
      }
    ),
    /* @__PURE__ */ jsxs(
      "mesh",
      {
        ref: ringRef,
        scale: [
          ringScale * FINAL_SCALE,
          ringScale * FINAL_SCALE,
          ringScale * FINAL_SCALE
        ],
        children: [
          /* @__PURE__ */ jsx4("ringGeometry", { args: [5, 6, 64] }),
          /* @__PURE__ */ jsx4(
            "meshBasicMaterial",
            {
              color,
              transparent: true,
              opacity: ringOpacity,
              side: THREE6.DoubleSide,
              depthTest: true
            }
          )
        ]
      }
    )
  ] });
};
var LandingEffect_default = LandingEffect;

// src/components/layers/arcs/ArcLight.tsx
import { Fragment as Fragment2, jsx as jsx5, jsxs as jsxs2 } from "react/jsx-runtime";
var PartialCurve = class extends THREE7.Curve {
  constructor(baseCurve, minT, maxT) {
    super();
    this.baseCurve = baseCurve;
    this.minT = minT;
    this.maxT = maxT;
  }
  getPoint(t, optionalTarget) {
    const u = this.minT + (this.maxT - this.minT) * t;
    return this.baseCurve.getPoint(u, optionalTarget);
  }
};
var Arc = ({
  color,
  startLat,
  startLon,
  endLat,
  endLon,
  radius,
  animationDuration = 2500,
  onDone,
  onProgressPersist = false
}) => {
  const meshRef = useRef4(null);
  const geometryRef = useRef4(null);
  const [done, setDone] = useState4(false);
  const [startTime] = useState4(() => performance.now());
  const [showLandingEffect, setShowLandingEffect] = useState4(false);
  const startVec = useMemo(
    () => latLongToVector3(startLat, startLon, radius),
    [startLat, startLon, radius]
  );
  const endVec = useMemo(
    () => latLongToVector3(endLat, endLon, radius),
    [endLat, endLon, radius]
  );
  const fullCurve = useMemo(() => {
    const midPoint = new THREE7.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
    const distance = startVec.distanceTo(endVec);
    const arcHeight = distance;
    midPoint.setLength(midPoint.length() + arcHeight);
    const control1 = new THREE7.Vector3().lerpVectors(startVec, midPoint, 0.25);
    const control2 = new THREE7.Vector3().lerpVectors(startVec, midPoint, 0.75);
    return new THREE7.CubicBezierCurve3(startVec, control1, control2, endVec);
  }, [startVec, endVec]);
  const tubeGeometry = useMemo(() => {
    return new THREE7.TubeGeometry(fullCurve, 64, 0.5, 8, false);
  }, [fullCurve]);
  useMemo(() => {
    geometryRef.current = tubeGeometry;
  }, [tubeGeometry]);
  useFrame4(() => {
    if (done) return;
    const elapsed = performance.now() - startTime;
    let t = elapsed / animationDuration;
    if (t > 1) t = 1;
    if (onProgressPersist) {
      const indexCount = geometryRef.current.index ? geometryRef.current.index.count : geometryRef.current.attributes.position.count;
      const drawCount = Math.floor(indexCount * t);
      geometryRef.current.setDrawRange(0, drawCount);
      if (t >= 1) {
        geometryRef.current.setDrawRange(0, indexCount);
        if (!showLandingEffect) setShowLandingEffect(true);
        setDone(true);
        onDone?.();
      }
    } else {
      if (!meshRef.current) return;
      let extendP = 0;
      let retractP = 0;
      if (t <= 0.5) {
        extendP = t / 0.5;
        retractP = 0;
      } else {
        extendP = 1;
        retractP = (t - 0.5) / 0.5;
        if (!showLandingEffect) setShowLandingEffect(true);
      }
      const startParam = retractP;
      const endParam = extendP;
      if (endParam <= startParam) {
        meshRef.current.visible = false;
      } else {
        meshRef.current.visible = true;
        const partialCurve = new PartialCurve(fullCurve, startParam, endParam);
        const newGeom = new THREE7.TubeGeometry(partialCurve, 64, 0.5, 8, false);
        if (meshRef.current.geometry) {
          meshRef.current.geometry.dispose();
        }
        meshRef.current.geometry = newGeom;
      }
      if (t >= 1) {
        meshRef.current.visible = false;
        setDone(true);
        onDone?.();
      }
    }
  });
  return /* @__PURE__ */ jsxs2(Fragment2, { children: [
    /* @__PURE__ */ jsxs2("mesh", { ref: meshRef, children: [
      onProgressPersist && /* @__PURE__ */ jsx5("primitive", { object: tubeGeometry, attach: "geometry" }),
      /* @__PURE__ */ jsx5("meshBasicMaterial", { color, transparent: true, opacity: 0.9 })
    ] }),
    showLandingEffect && /* @__PURE__ */ jsx5(
      LandingEffect_default,
      {
        position: endVec,
        color,
        onDone: () => setShowLandingEffect(false)
      }
    )
  ] });
};
var ArcLight_default = Arc;

// src/components/layers/arcs/ArcGroup.tsx
import { Fragment as Fragment3, jsx as jsx6 } from "react/jsx-runtime";
function createRandomArc(allPoints) {
  const i = Math.floor(Math.random() * allPoints.length);
  const id = uuidv4();
  return {
    id,
    start: allPoints[i].start,
    end: allPoints[i].end
  };
}
function ArcGroup({
  locationArray,
  color,
  radius,
  animationDuration = 2500,
  freeMode = false,
  onProgressPersist = true
}) {
  const [arcsToRender, setArcsToRender] = useState5([]);
  const [arcsTriggered, setArcsTriggered] = useState5([]);
  const [arcsCompleted, setArcsCompleted] = useState5([]);
  const spawnIntervalRef = useRef5(null);
  function showAllArcs() {
    const arcsWithId = locationArray.map(
      (arc) => arc.id ? arc : { ...arc, id: uuidv4() }
    );
    setArcsToRender(arcsWithId);
    setArcsTriggered(Array(arcsWithId.length).fill(true));
    setArcsCompleted(Array(arcsWithId.length).fill(false));
  }
  function startFreeMode() {
    setArcsToRender([]);
    setArcsTriggered([]);
    setArcsCompleted([]);
    if (!spawnIntervalRef.current) {
      spawnIntervalRef.current = setInterval(() => {
        const newArc = createRandomArc(locationArray);
        setArcsToRender((prev) => [...prev, newArc]);
        setArcsTriggered((prev) => [...prev, false]);
        setArcsCompleted((prev) => [...prev, false]);
      }, 1500);
    }
  }
  useEffect5(() => {
    return () => {
      if (spawnIntervalRef.current) {
        clearInterval(spawnIntervalRef.current);
        spawnIntervalRef.current = null;
      }
    };
  }, []);
  useEffect5(() => {
    if (spawnIntervalRef.current) {
      clearInterval(spawnIntervalRef.current);
      spawnIntervalRef.current = null;
    }
    if (freeMode) {
      startFreeMode();
    } else {
      showAllArcs();
    }
  }, [freeMode]);
  useEffect5(() => {
    arcsToRender.forEach((arc, i) => {
      if (!arcsTriggered[i]) {
        const delay = Math.random() * 500;
        setTimeout(() => {
          setArcsTriggered((prev) => {
            const copy = [...prev];
            copy[i] = true;
            return copy;
          });
        }, delay);
      }
    });
  }, [arcsToRender, arcsTriggered]);
  useEffect5(() => {
    if (!freeMode || onProgressPersist) return;
    const activeArcs = arcsToRender.filter((_, i) => !arcsCompleted[i]);
    if (activeArcs.length !== arcsToRender.length) {
      const newTriggered = [];
      const newCompleted = [];
      arcsToRender.forEach((arc, i) => {
        if (!arcsCompleted[i]) {
          newTriggered.push(arcsTriggered[i]);
          newCompleted.push(arcsCompleted[i]);
        }
      });
      setArcsToRender(activeArcs);
      setArcsTriggered(newTriggered);
      setArcsCompleted(newCompleted);
    }
  }, [arcsToRender, arcsCompleted, arcsTriggered, freeMode, onProgressPersist]);
  return /* @__PURE__ */ jsx6(Fragment3, { children: arcsToRender.map((arc, i) => {
    if (!arcsTriggered[i]) return null;
    if (arcsCompleted[i] && !onProgressPersist) return null;
    return /* @__PURE__ */ jsx6(
      ArcLight_default,
      {
        color,
        startLat: arc.start.lat,
        startLon: arc.start.lon,
        endLat: arc.end.lat,
        endLon: arc.end.lon,
        radius,
        animationDuration,
        onProgressPersist,
        onDone: () => {
          setArcsCompleted((prev) => {
            const copy = [...prev];
            copy[i] = true;
            return copy;
          });
        }
      },
      arc.id
    );
  }) });
}

// src/components/layers/Atmosphere.tsx
import { useRef as useRef6 } from "react";
import * as THREE8 from "three";
import { jsx as jsx7, jsxs as jsxs3 } from "react/jsx-runtime";
var SEGMENTS = 128;
var Atmosphere = ({
  radius,
  scaleFactor,
  color,
  power,
  intensity,
  opacity
}) => {
  const meshRef = useRef6(null);
  const scale = Array(3).fill(
    scaleFactor
  );
  return /* @__PURE__ */ jsxs3("mesh", { ref: meshRef, scale, rotation: [0, 0, 0], children: [
    /* @__PURE__ */ jsx7("sphereGeometry", { args: [radius, SEGMENTS, SEGMENTS] }),
    /* @__PURE__ */ jsx7(
      "shaderMaterial",
      {
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewPosition;

          void main() {
            vNormal = normalize(normalMatrix * normal);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vViewPosition = -mvPosition.xyz;
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uIntensity;
          uniform float uOpacity;
          uniform float uPower;

          varying vec3 vNormal;
          varying vec3 vViewPosition;

          void main() {
            vec3 normal = normalize(vNormal);
            vec3 viewDir = normalize(vViewPosition);

            float rim = 1.0 - abs(dot(viewDir, normal));
            rim = pow(rim, uPower) * uIntensity;

            gl_FragColor = vec4(uColor * rim, rim * uOpacity);
          }
        `,
        uniforms: {
          uColor: { value: new THREE8.Color(color) },
          uIntensity: { value: intensity },
          uOpacity: { value: opacity },
          uPower: { value: power }
        },
        transparent: true,
        side: THREE8.BackSide,
        depthWrite: false,
        blending: THREE8.AdditiveBlending
      }
    )
  ] });
};
var Atmosphere_default = Atmosphere;

// src/components/layers/BaseSphere.tsx
import { jsx as jsx8, jsxs as jsxs4 } from "react/jsx-runtime";
var BaseSphere = ({
  radius,
  color,
  emissive,
  emissiveIntensity,
  shininess,
  specular
}) => {
  return /* @__PURE__ */ jsxs4("mesh", { children: [
    /* @__PURE__ */ jsx8("sphereGeometry", { args: [radius, 128, 128] }),
    /* @__PURE__ */ jsx8(
      "meshPhongMaterial",
      {
        color,
        emissive,
        shininess,
        emissiveIntensity,
        specular
      }
    )
  ] });
};
var BaseSphere_default = BaseSphere;

// src/components/layers/CityMarkerGroup.tsx
import { useMemo as useMemo3 } from "react";

// src/components/layers/helpers/CityMarker.tsx
import { useFrame as useFrame5 } from "@react-three/fiber";
import { useEffect as useEffect6, useMemo as useMemo2, useRef as useRef7 } from "react";
import * as THREE9 from "three";
import { jsx as jsx9, jsxs as jsxs5 } from "react/jsx-runtime";
var CityMarker = ({ position, color, markerSize }) => {
  const groupRef = useRef7(null);
  const normal = useMemo2(() => position.clone().normalize(), [position]);
  useEffect6(() => {
    if (!groupRef.current) return;
    const zAxis = new THREE9.Vector3(0, 0, 1);
    const quat = new THREE9.Quaternion().setFromUnitVectors(zAxis, normal);
    groupRef.current.quaternion.copy(quat);
    groupRef.current.position.copy(position);
  }, [normal, position]);
  return /* @__PURE__ */ jsxs5("group", { ref: groupRef, children: [
    /* @__PURE__ */ jsxs5("mesh", { children: [
      /* @__PURE__ */ jsx9("circleGeometry", { args: [markerSize, 32] }),
      /* @__PURE__ */ jsx9("meshBasicMaterial", { color, side: THREE9.DoubleSide })
    ] }),
    /* @__PURE__ */ jsx9(PulseRing, { baseRadius: markerSize * 1, color })
  ] });
};
var CityMarker_default = CityMarker;
function PulseRing({
  baseRadius,
  color
}) {
  const ringRef = useRef7(null);
  const PULSE_DURATION = 2.2;
  const MIN_SCALE = 1;
  const MAX_SCALE = 2.5;
  useFrame5((state, delta) => {
    if (!ringRef.current) return;
    if (!ringRef.current.userData.elapsed) {
      ringRef.current.userData.elapsed = 0;
    }
    ringRef.current.userData.elapsed += delta;
    let t = ringRef.current.userData.elapsed / PULSE_DURATION;
    if (t > 1) {
      ringRef.current.userData.elapsed = 0;
      t = 0;
    }
    const scale = MIN_SCALE + (MAX_SCALE - MIN_SCALE) * t;
    const opacity = 1 - t;
    ringRef.current.scale.set(scale, scale, scale);
    const material = ringRef.current.material;
    material.opacity = opacity;
  });
  return /* @__PURE__ */ jsxs5("mesh", { ref: ringRef, children: [
    /* @__PURE__ */ jsx9("ringGeometry", { args: [baseRadius * 1, baseRadius * 1.5, 64] }),
    /* @__PURE__ */ jsx9(
      "meshBasicMaterial",
      {
        color,
        transparent: true,
        opacity: 1,
        side: THREE9.DoubleSide
      }
    )
  ] });
}

// src/components/layers/CityMarkerGroup.tsx
import { Fragment as Fragment4, jsx as jsx10 } from "react/jsx-runtime";
var CityMarkers = ({
  cities,
  radius,
  color = "#ffcd53",
  markerSize = 1.5
}) => {
  const uniqueCities = useMemo3(() => {
    const map = /* @__PURE__ */ new Map();
    for (const city of cities) {
      map.set(city.name, city);
    }
    return Array.from(map.values());
  }, [cities]);
  return /* @__PURE__ */ jsx10(Fragment4, { children: uniqueCities.map((city, i) => {
    const position = latLongToVector3(city.lat, city.lon, radius);
    return /* @__PURE__ */ jsx10(
      CityMarker_default,
      {
        position,
        color,
        markerSize
      },
      city.name + i
    );
  }) });
};
var CityMarkerGroup_default = CityMarkers;

// src/components/layers/LandDots.tsx
import { useEffect as useEffect7, useMemo as useMemo4, useRef as useRef8 } from "react";
import { Color as Color2 } from "three";
import { jsx as jsx11, jsxs as jsxs6 } from "react/jsx-runtime";
var LandDots = ({
  dots,
  spotlightCountries,
  pointSize,
  dotColor,
  highlightColor,
  edgeFadeStart = 0.7,
  edgeFadeEnd = 0.35
}) => {
  const [baseR, baseG, baseB] = useMemo4(() => {
    const color = new Color2(dotColor);
    return [color.r, color.g, color.b];
  }, [dotColor]);
  const [highlightR, highlightG, highlightB] = useMemo4(() => {
    const color = new Color2(highlightColor);
    return [color.r, color.g, color.b];
  }, [highlightColor]);
  const positions = useMemo4(() => {
    return new Float32Array(dots.flatMap((d) => [d.x, d.y, d.z]));
  }, [dots]);
  const colors = useMemo4(() => {
    return new Float32Array(dots.flatMap(() => [baseR, baseG, baseB]));
  }, [dots, baseR, baseG, baseB]);
  const colorAttrRef = useRef8(null);
  useEffect7(() => {
    if (!colorAttrRef.current || dots.length === 0) return;
    const colorArray = colorAttrRef.current.array;
    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i];
      const offset = i * 3;
      if (spotlightCountries && spotlightCountries.includes(dot.isoA3)) {
        colorArray[offset] = highlightR;
        colorArray[offset + 1] = highlightG;
        colorArray[offset + 2] = highlightB;
      } else {
        colorArray[offset] = baseR;
        colorArray[offset + 1] = baseG;
        colorArray[offset + 2] = baseB;
      }
    }
    colorAttrRef.current.needsUpdate = true;
  }, [
    dots,
    spotlightCountries,
    baseR,
    baseG,
    baseB,
    highlightR,
    highlightG,
    highlightB
  ]);
  if (dots.length === 0) return null;
  return /* @__PURE__ */ jsxs6("points", { children: [
    /* @__PURE__ */ jsxs6("bufferGeometry", { children: [
      /* @__PURE__ */ jsx11(
        "bufferAttribute",
        {
          attach: "attributes-position",
          args: [positions, 3],
          count: positions.length / 3,
          itemSize: 3
        }
      ),
      /* @__PURE__ */ jsx11(
        "bufferAttribute",
        {
          ref: colorAttrRef,
          attach: "attributes-color",
          args: [colors, 3],
          count: colors.length / 3,
          itemSize: 3
        }
      )
    ] }),
    /* @__PURE__ */ jsx11(
      "shaderMaterial",
      {
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        uniforms: {
          size: { value: pointSize },
          edgeFadeStart: { value: edgeFadeStart },
          edgeFadeEnd: { value: edgeFadeEnd }
        },
        vertexShader: `
          uniform float size;
          uniform float edgeFadeStart;
          uniform float edgeFadeEnd;

          varying vec3 vColor;
          varying float vOpacity;

          void main() {
            vColor = color;

            // Convert local 'position' to world space
            vec4 worldPos4 = modelMatrix * vec4(position, 1.0);
            vec3 worldPos = worldPos4.xyz;

            // Normal from globe center
            vec3 worldNormal = normalize(worldPos);

            // Direction from camera
            vec3 cameraDir = normalize(cameraPosition);

            // Dot product in world space
            float dotProduct = dot(worldNormal, cameraDir);

            // Apply fade
            vOpacity = smoothstep(edgeFadeEnd, edgeFadeStart, dotProduct);

            // MVP transform
            vec4 mvPosition = viewMatrix * worldPos4;
            gl_Position = projectionMatrix * mvPosition;

            // Adjust point size based on distance (example factor)
            float distanceFactor = 800.0 / -mvPosition.z;
            gl_PointSize = size * distanceFactor;
          }
        `,
        fragmentShader: `
            varying vec3 vColor;
    varying float vOpacity;

    void main() {
      // gl_PointCoord: [0,1] range in x & y
      vec2 coord = gl_PointCoord * 2.0 - 1.0;
      float dist = length(coord);


      // Hard edge or smooth fade
      float alpha = 1.0;
      // float alpha = 1.0 - smoothstep(0.95, 1.0, dist);

      gl_FragColor = vec4(vColor, alpha * vOpacity);
    }
        `
      }
    )
  ] });
};
var LandDots_default = LandDots;

// src/components/SceneHelpers.tsx
import { useEffect as useEffect8 } from "react";
import * as THREE10 from "three";
import { Fragment as Fragment5, jsx as jsx12, jsxs as jsxs7 } from "react/jsx-runtime";
var SceneHelpers = ({ axesHelperRef, cameraRef }) => {
  useEffect8(() => {
    if (axesHelperRef.current) {
      axesHelperRef.current.visible = true;
    }
  }, [axesHelperRef]);
  return /* @__PURE__ */ jsxs7(Fragment5, { children: [
    /* @__PURE__ */ jsx12(
      "primitive",
      {
        ref: axesHelperRef,
        object: new THREE10.AxesHelper(500).setColors("red", "white", "blue")
      }
    ),
    /* @__PURE__ */ jsx12("gridHelper", { args: [1e3, 50] }),
    /* @__PURE__ */ jsx12(
      "primitive",
      {
        object: new THREE10.BoxHelper(
          new THREE10.Mesh(new THREE10.SphereGeometry(EARTH_RADIUS))
        )
      }
    ),
    cameraRef.current && /* @__PURE__ */ jsx12("primitive", { object: new THREE10.CameraHelper(cameraRef.current) }),
    /* @__PURE__ */ jsx12("polarGridHelper", { args: [EARTH_RADIUS, 16, 8, 64] })
  ] });
};
var SceneHelpers_default = SceneHelpers;

// src/components/useLandDotsData.ts
import { useEffect as useEffect9, useState as useState6 } from "react";
function useLandDotsData(jsonUrl) {
  const [dots, setDots] = useState6([]);
  const [isLoading, setIsLoading] = useState6(true);
  useEffect9(() => {
    let isCancelled = false;
    (async () => {
      try {
        const response = await fetch(jsonUrl);
        const data = await response.json();
        if (!isCancelled) {
          setDots(data);
        }
      } catch (err) {
        console.error("Failed to load landDots:", err);
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    })();
    return () => {
      isCancelled = true;
    };
  }, [jsonUrl]);
  return { dots, isLoading };
}

// src/components/EarthScene.tsx
import { jsx as jsx13, jsxs as jsxs8 } from "react/jsx-runtime";
var EarthScene = ({
  arcs,
  enableHelpers,
  focusIso,
  spotlightCities,
  spotlightCountries,
  spotlightMiles
}) => {
  const controlsRef = useRef9(null);
  const axesHelperRef = useRef9(null);
  const cameraRef = useRef9(null);
  const globeRef = useRef9(null);
  const rotateControllerRef = useRef9(null);
  const isSmallUp = breakpoint_default("sm");
  const { isLoading, dots } = useLandDotsData(
    `/landDots-150rad-${isSmallUp ? "60" : "25"}k.json`
  );
  return /* @__PURE__ */ jsx13(
    Canvas,
    {
      gl: { alpha: true },
      style: { background: "transparent" },
      camera: { position: [0, 400, 900], fov: 35 },
      onCreated: (state) => {
        cameraRef.current = state.camera;
        state.raycaster.params.Points.threshold = 2;
      },
      children: /* @__PURE__ */ jsxs8(ScaleOffsetController_default, { children: [
        /* @__PURE__ */ jsx13(
          OrbitControls,
          {
            ref: controlsRef,
            enableRotate: false,
            enableDamping: true,
            minDistance: 300,
            minPolarAngle: 0.3,
            maxPolarAngle: Math.PI - 0.3,
            enablePan: false,
            maxDistance: MAX_ZOOMED_OUT
          }
        ),
        /* @__PURE__ */ jsx13(
          "directionalLight",
          {
            intensity: 1.2,
            color: "#ffe8d6",
            position: [300, 3e3, 300]
          }
        ),
        /* @__PURE__ */ jsx13(
          "directionalLight",
          {
            intensity: 1.4,
            color: "#ff9a6d",
            position: [2500, 200, -800]
          }
        ),
        /* @__PURE__ */ jsx13(
          "directionalLight",
          {
            intensity: 1,
            color: "#ff6b9a",
            position: [-2e3, 600, -400]
          }
        ),
        /* @__PURE__ */ jsx13(
          "directionalLight",
          {
            intensity: 0.6,
            color: "#6a5299",
            position: [-800, 0, -800]
          }
        ),
        /* @__PURE__ */ jsx13(
          "directionalLight",
          {
            intensity: 0.7,
            color: "#9a8cff",
            position: [-500, 0, 300]
          }
        ),
        /* @__PURE__ */ jsx13("ambientLight", { intensity: 0.55, color: "#ffffff" }),
        /* @__PURE__ */ jsx13(Suspense, { fallback: null, children: /* @__PURE__ */ jsx13(
          FocusController_default,
          {
            cameraRef,
            controlsRef,
            rotateControllerRef,
            dots,
            focusIso,
            children: /* @__PURE__ */ jsx13(RotateController_default, { ref: rotateControllerRef, rotationSpeed: 0.02, children: /* @__PURE__ */ jsxs8("group", { ref: globeRef, visible: !isLoading, children: [
              /* @__PURE__ */ jsx13(
                BaseSphere_default,
                {
                  radius: EARTH_RADIUS - 1,
                  color: "#533f7b",
                  emissive: "#08020e",
                  emissiveIntensity: 0.4,
                  shininess: 5,
                  specular: "#222222"
                }
              ),
              /* @__PURE__ */ jsx13(
                LandDots_default,
                {
                  dotColor: "#e4d6f6",
                  highlightColor: "#d35bff",
                  dots,
                  pointSize: isSmallUp ? 2 : 2.3,
                  spotlightCountries,
                  edgeFadeStart: isSmallUp ? 0.6 : 0.8,
                  edgeFadeEnd: isSmallUp ? 0.3 : 0.2
                }
              ),
              /* @__PURE__ */ jsx13(
                Atmosphere_default,
                {
                  radius: EARTH_RADIUS,
                  scaleFactor: 1,
                  color: "#f1aece",
                  power: 15,
                  intensity: 5,
                  opacity: 0.5
                }
              ),
              !spotlightCountries && !spotlightCities && /* @__PURE__ */ jsx13(
                ArcGroup,
                {
                  locationArray: !!spotlightMiles ? getArcsFromLegs(spotlightMiles) : arcs ?? [],
                  color: "#ef9bfc",
                  radius: EARTH_RADIUS,
                  animationDuration: 1e3,
                  onProgressPersist: !!spotlightMiles,
                  freeMode: !spotlightMiles
                }
              ),
              !!spotlightCities && /* @__PURE__ */ jsx13(
                CityMarkerGroup_default,
                {
                  cities: spotlightCities,
                  radius: EARTH_RADIUS,
                  color: "#e6b3ff",
                  markerSize: 1
                }
              )
            ] }) })
          }
        ) }),
        enableHelpers && /* @__PURE__ */ jsx13(SceneHelpers_default, { axesHelperRef, cameraRef })
      ] })
    }
  );
};
var EarthScene_default = EarthScene;

// src/components/layers/arcs/AllArcsStaticMesh.tsx
import { useEffect as useEffect10, useMemo as useMemo5, useState as useState7 } from "react";
import { Fragment as Fragment6, jsx as jsx14 } from "react/jsx-runtime";
var AllArcsStaticMesh = ({
  flights,
  color,
  radius,
  behavior
}) => {
  const [opacity, setOpacity] = useState7(!behavior ? 1 : 0);
  useEffect10(() => {
    if (behavior === "flicker") {
      let elapsed = 0;
      const flickerInterval = 100;
      const totalDuration = 1e3;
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
      let frameId = null;
      const startTime = performance.now();
      const duration = 1e3;
      const animate = (now) => {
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
  const arcGeometries = useMemo5(() => {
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
  return /* @__PURE__ */ jsx14(Fragment6, { children: arcGeometries.map((geometry, index) => /* @__PURE__ */ jsx14("mesh", { geometry, children: /* @__PURE__ */ jsx14("meshBasicMaterial", { color, transparent: true, opacity }) }, index)) });
};
var AllArcsStaticMesh_default = AllArcsStaticMesh;
export {
  AllArcsStaticMesh_default as AllArcsStaticMesh,
  ArcGroup,
  Atmosphere_default as Atmosphere,
  BaseSphere_default as BaseSphere,
  CityMarkerGroup_default as CityMarkers,
  EARTH_RADIUS,
  EarthScene_default as EarthScene,
  LandDots_default as LandDots,
  MAX_ZOOMED_OUT,
  SceneHelpers_default as SceneHelpers,
  buildAllArcs,
  getArcCities,
  getArcsFromLegs,
  getCountryCentroid,
  latLongToVector3,
  breakpoint_default as useAtOrAboveBreakpoint,
  useLandDotsData
};
//# sourceMappingURL=index.js.map