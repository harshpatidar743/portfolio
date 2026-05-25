'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

type ModelViewerProps = {
  modelUrl: string
  modelType?: string
}

export default function ModelViewer({ modelUrl, modelType }: ModelViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount || !modelUrl) return

    setError('')
    setLoading(true)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x050505)

    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.01, 1000)
    camera.position.set(3, 2, 4)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08

    const ambient = new THREE.HemisphereLight(0xffffff, 0x222222, 2.4)
    scene.add(ambient)

    const key = new THREE.DirectionalLight(0xffffff, 2.8)
    key.position.set(4, 6, 4)
    scene.add(key)

    const fill = new THREE.DirectionalLight(0xff6b00, 1.4)
    fill.position.set(-4, 2, -3)
    scene.add(fill)



    let model: THREE.Object3D | null = null
    let disposed = false

    const fitModel = (object: THREE.Object3D) => {
      const box = new THREE.Box3().setFromObject(object)
      const size = box.getSize(new THREE.Vector3())
      const center = box.getCenter(new THREE.Vector3())
      const maxDim = Math.max(size.x, size.y, size.z) || 1
      const scale = 2.6 / maxDim

      object.scale.multiplyScalar(scale)
      object.position.sub(center.multiplyScalar(scale))

      const fittedBox = new THREE.Box3().setFromObject(object)
      const fittedSize = fittedBox.getSize(new THREE.Vector3())
      const fittedCenter = fittedBox.getCenter(new THREE.Vector3())
      const distance = Math.max(fittedSize.x, fittedSize.y, fittedSize.z) * 1.8

      camera.position.set(distance, distance * 0.65, distance)
      camera.lookAt(fittedCenter)
      controls.target.copy(fittedCenter)
      controls.update()
    }

    const ext = (modelType || modelUrl.split('.').pop() || '').split('?')[0].toLowerCase()
    const loader = ext === 'fbx' ? new FBXLoader() : new GLTFLoader()

    loader.load(
      modelUrl,
      loaded => {
        if (disposed) return
        model = 'scene' in loaded ? loaded.scene : loaded
        scene.add(model)
        fitModel(model)
        setLoading(false)
      },
      undefined,
      () => {
        if (disposed) return
        setError('Could not load this 3D model.')
        setLoading(false)
      }
    )

    const resize = () => {
      if (!mount) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }

    window.addEventListener('resize', resize)

    let frame = 0
    const animate = () => {
      frame = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      controls.dispose()
      renderer.dispose()
      scene.traverse(object => {
        if ('geometry' in object && object.geometry instanceof THREE.BufferGeometry) {
          object.geometry.dispose()
        }
        if ('material' in object) {
          const material = object.material
          if (Array.isArray(material)) material.forEach(item => item.dispose())
          else if (material instanceof THREE.Material) material.dispose()
        }
      })
      renderer.domElement.remove()
    }
  }, [modelType, modelUrl])

  return (
    <div className="model-viewer">
      <div ref={mountRef} className="model-canvas" />
      {loading && <div className="model-state">Loading model...</div>}
      {error && <div className="model-state">{error}</div>}
    </div>
  )
}
