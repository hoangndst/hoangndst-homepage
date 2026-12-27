'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { ACESFilmicToneMapping, Box3, Group, MathUtils, Vector2, Vector3 } from 'three'

const MODEL_URL = '/static/images/gopher.glb'

function GopherModel({ animate }: { animate: boolean }) {
  const gltf = useGLTF(MODEL_URL)
  const group = useRef<Group>(null)
  const gaze = useRef(new Vector2(-0.18, 0.02))
  const targetGaze = useRef(new Vector2(-0.18, 0.02))

  const model = useMemo(() => {
    const scene = gltf.scene.clone(true)
    const box = new Box3().setFromObject(scene)
    const center = box.getCenter(new Vector3())
    const size = box.getSize(new Vector3())
    scene.position.sub(center)
    scene.scale.setScalar(1.7 / Math.max(size.x, size.y, size.z))
    return scene
  }, [gltf.scene])

  useEffect(() => {
    if (!animate) return

    const onPointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1
      const ny = -(event.clientY / window.innerHeight) * 2 + 1
      targetGaze.current.set(
        MathUtils.clamp(nx * 0.42, -0.42, 0.42),
        MathUtils.clamp(ny * 0.32, -0.3, 0.32)
      )
    }

    window.addEventListener('pointermove', onPointerMove)
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [animate])

  useFrame(({ clock }) => {
    if (!group.current) return

    const leftPupil = model.getObjectByName('LeftPupilPivot')
    const rightPupil = model.getObjectByName('RightPupilPivot')

    if (!animate) {
      group.current.position.y = 0
      group.current.scale.set(1, 1, 1)
      if (leftPupil) leftPupil.rotation.set(0, -0.18, 0)
      if (rightPupil) rightPupil.rotation.set(0, -0.18, 0)
      return
    }

    const t = clock.getElapsedTime()
    group.current.position.y = Math.sin(t * 1.8) * 0.04
    const breath = 1 + Math.sin(t * 1.8) * 0.008
    group.current.scale.set(breath, 1 / Math.sqrt(breath), breath)

    const leftPaw = model.getObjectByName('LeftPaw')
    const rightPaw = model.getObjectByName('RightPaw')
    const leftEar = model.getObjectByName('LeftEar')
    const rightEar = model.getObjectByName('RightEar')
    if (leftPaw) leftPaw.rotation.z = 0.18 + Math.sin(t * 2.2) * 0.05
    if (rightPaw) rightPaw.rotation.z = -0.18 - Math.sin(t * 2.2) * 0.05
    if (leftEar) leftEar.rotation.z = 0.35 + Math.sin(t * 1.4) * 0.025
    if (rightEar) rightEar.rotation.z = -0.35 - Math.sin(t * 1.4) * 0.025

    gaze.current.lerp(targetGaze.current, 0.1)
    if (leftPupil) {
      leftPupil.rotation.y = gaze.current.x
      leftPupil.rotation.x = -gaze.current.y
    }
    if (rightPupil) {
      rightPupil.rotation.y = gaze.current.x
      rightPupil.rotation.x = -gaze.current.y
    }
  })

  return (
    <group ref={group}>
      <primitive object={model} />
    </group>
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
    <Canvas
      camera={{ position: [0, 0.12, 3.35], fov: 38 }}
      frameloop={animate ? 'always' : 'demand'}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.08
      }}
    >
      <hemisphereLight args={['#ffffff', '#cbd5e1', 1.15]} />
      <directionalLight position={[4.5, 7.5, 6]} intensity={1.45} color="#fffaf2" />
      <directionalLight position={[-5.5, 2.5, 4]} intensity={0.65} color="#e0f2fe" />
      <directionalLight position={[0, 4, -5.5]} intensity={0.8} />
      <Suspense fallback={null}>
        <GopherModel animate={animate} />
      </Suspense>
      <OrbitControls
        enablePan={false}
        enableDamping
        minDistance={2.2}
        maxDistance={5.5}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.62}
        target={[0, 0.02, 0]}
      />
    </Canvas>
  )
}

useGLTF.preload(MODEL_URL)
