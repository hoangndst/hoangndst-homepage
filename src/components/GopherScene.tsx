'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { Mesh } from 'three'

function GopherModel({ animate }: { animate: boolean }) {
  const gltf = useGLTF('/static/images/gopher.glb')
  const mesh = useRef<Mesh>(null!)

  useFrame((_, delta) => {
    if (animate && mesh.current) mesh.current.rotation.y += delta * 0.4
  })

  return (
    <mesh ref={mesh}>
      <primitive object={gltf.scene} />
    </mesh>
  )
}

export default function GopherScene() {
  const [animate, setAnimate] = useState(false)

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const updateMotionPreference = () => setAnimate(motionPreference.matches)

    updateMotionPreference()
    motionPreference.addEventListener('change', updateMotionPreference)
    return () => motionPreference.removeEventListener('change', updateMotionPreference)
  }, [])

  return (
    <Canvas camera={{ position: [0, 0, 1], fov: 50 }} frameloop={animate ? 'always' : 'demand'}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 10, 7]} intensity={1} />
      <Suspense fallback={null}>
        <GopherModel animate={animate} />
      </Suspense>
      <OrbitControls minDistance={1} enableDamping />
    </Canvas>
  )
}
