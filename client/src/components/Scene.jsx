import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import { useRef } from 'react';
function Orb({position,scale,color}) {
  const ref = useRef();
  useFrame((state,delta) => { if(ref.current){ref.current.rotation.x += delta*.12;ref.current.rotation.y += delta*.18;} });
  return <Float speed={1.2} rotationIntensity={.5} floatIntensity={1.2}>
    <mesh ref={ref} position={position} scale={scale}><icosahedronGeometry args={[1,2]}/><meshStandardMaterial color={color} roughness={.22} metalness={.65} wireframe/></mesh>
  </Float>;
}
export default function Scene() {
  return <div className="scene" aria-hidden="true"><Canvas camera={{position:[0,0,7],fov:45}} dpr={[1,1.5]}>
    <ambientLight intensity={1.3}/><pointLight position={[4,4,4]} intensity={3} color="#ff5c7a"/><pointLight position={[-4,-2,2]} intensity={2} color="#6d9cff"/>
    <Orb position={[1.8,.4,0]} scale={1.25} color="#ff5c7a"/><Orb position={[-2,-.8,-1]} scale={.75} color="#9cbcff"/>
    <Sparkles count={65} scale={7} size={2} speed={.25} color="#dcebff"/>
  </Canvas></div>;
}
