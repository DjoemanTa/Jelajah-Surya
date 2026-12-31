import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import gsap from 'gsap'
import { PLANET } from './planet'
import { waktu as kendali } from './data'

type Props = { terpilih: string | null; onPilih: (nama: string | null) => void }

const FILE: Record<string, string> = {
  Merkurius: 'mercury', Venus: 'venus_atmosphere', Bumi: 'earth_daymap', Mars: 'mars',
  Jupiter: 'jupiter', Saturnus: 'saturn', Uranus: 'uranus', Neptunus: 'neptune',
}
const MIRING: Record<string, number> = { Bumi: 23, Mars: 25, Jupiter: 3, Saturnus: 27, Uranus: 98, Neptunus: 28 }

export default function Scene({ terpilih, onPilih }: Props) {
  const wadah = useRef<HTMLDivElement>(null)
  const fokus = useRef<((nama: string | null) => void) | null>(null)

  useEffect(() => {
    const el = wadah.current!
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000)
    camera.position.set(0, 30, 50)
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    el.appendChild(renderer.domElement)
    const kontrol = new OrbitControls(camera, renderer.domElement)
    kontrol.enablePan = false
    kontrol.enableDamping = true
    kontrol.maxDistance = 120

    const muat = new THREE.TextureLoader()
    const tekstur = (nama: string) => {
      const t = muat.load(`${import.meta.env.BASE_URL}tekstur/2k_${nama}`)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 4
      return t
    }

    const langit = tekstur('stars_milky_way.jpg')
    langit.mapping = THREE.EquirectangularReflectionMapping
    scene.background = langit
    scene.backgroundIntensity = 0.5

    scene.add(new THREE.AmbientLight(0xffffff, 0.12))
    scene.add(new THREE.PointLight(0xfff1dd, 3, 0, 0))
    const matahari = new THREE.Mesh(
      new THREE.SphereGeometry(3, 48, 48),
      new THREE.MeshBasicMaterial({ map: tekstur('sun.jpg'), color: new THREE.Color(2, 1.6, 1.2) }),
    )
    scene.add(matahari)

    const planet = PLANET.map((p, i) => {
      const grup = new THREE.Group()
      const poros = new THREE.Group()
      poros.rotation.z = THREE.MathUtils.degToRad(MIRING[p.nama] ?? 0)
      const bola = new THREE.Mesh(
        new THREE.SphereGeometry(p.ukuran, 48, 48),
        new THREE.MeshStandardMaterial({ map: tekstur(FILE[p.nama] + '.jpg'), roughness: 0.9 }),
      )
      bola.name = p.nama
      poros.add(bola)
      grup.add(poros)

      let awan: THREE.Mesh | null = null
      if (p.nama === 'Bumi') {
        awan = new THREE.Mesh(
          new THREE.SphereGeometry(p.ukuran * 1.012, 48, 48),
          new THREE.MeshStandardMaterial({ alphaMap: tekstur('earth_clouds.jpg'), transparent: true, depthWrite: false }),
        )
        const atmosfer = new THREE.Mesh(
          new THREE.SphereGeometry(p.ukuran * 1.15, 48, 48),
          new THREE.ShaderMaterial({
            side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
            fragmentShader: 'varying vec3 n; void main(){ float a = pow(clamp(-n.z * 2., 0., 1.), 2.); gl_FragColor = vec4(.25,.55,1., a * .8); }',
          }),
        )
        poros.add(awan, atmosfer)
      }

      if (p.nama === 'Saturnus') {
        const dalam = p.ukuran * 1.25
        const luar = p.ukuran * 2.3
        const bentuk = new THREE.RingGeometry(dalam, luar, 128)
        const pos = bentuk.attributes.position
        const uv = bentuk.attributes.uv
        for (let k = 0; k < pos.count; k++) {
          const r = Math.hypot(pos.getX(k), pos.getY(k))
          uv.setXY(k, (r - dalam) / (luar - dalam), 0.5)
        }
        const cincin = new THREE.Mesh(bentuk, new THREE.MeshBasicMaterial({
          map: tekstur('saturn_ring_alpha.png'), transparent: true, side: THREE.DoubleSide, opacity: 0.9,
        }))
        cincin.rotation.x = -Math.PI / 2
        poros.add(cincin)
      }

      const orbit = new THREE.Mesh(
        new THREE.RingGeometry(p.jarak - 0.015, p.jarak + 0.015, 192),
        new THREE.MeshBasicMaterial({ color: 0x64748b, side: THREE.DoubleSide, transparent: true, opacity: 0.35 }),
      )
      orbit.rotation.x = Math.PI / 2
      scene.add(grup, orbit)
      return { ...p, grup, bola, awan, sudut: i * 1.3 }
    })

    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const pendar = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.5, 0.9)
    composer.addPass(pendar)
    composer.addPass(new OutputPass())

    let jalan = true
    let lalu = 0
    const terbang = (posisi: THREE.Vector3, target: THREE.Vector3) => {
      const opsi = { duration: 2, ease: 'power3.inOut', overwrite: true }
      gsap.to(camera.position, { x: posisi.x, y: posisi.y, z: posisi.z, ...opsi })
      gsap.to(kontrol.target, { x: target.x, y: target.y, z: target.z, ...opsi })
    }

    fokus.current = (nama) => {
      const p = planet.find((x) => x.nama === nama)
      jalan = !p
      if (!p) return terbang(new THREE.Vector3(0, 30, 50), new THREE.Vector3())
      const t = p.grup.position
      const keMatahari = t.clone().negate().normalize()
      const samping = new THREE.Vector3(-keMatahari.z, 0, keMatahari.x)
      const arah = keMatahari.add(samping.multiplyScalar(0.8)).normalize()
      const jauh = p.ukuran * (p.nama === 'Saturnus' ? 8 : 5) + 1
      const posisi = t.clone().addScaledVector(arah, jauh)
      posisi.y += p.ukuran
      terbang(posisi, t.clone().setY(-p.ukuran * 0.7))
    }

    let awalX = 0
    let awalY = 0
    const tekan = (e: PointerEvent) => { awalX = e.clientX; awalY = e.clientY }
    const lepas = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - awalX, e.clientY - awalY) > 8) return
      const kotak = el.getBoundingClientRect()
      const titik = new THREE.Vector2(
        ((e.clientX - kotak.left) / kotak.width) * 2 - 1,
        -((e.clientY - kotak.top) / kotak.height) * 2 + 1,
      )
      const sinar = new THREE.Raycaster()
      sinar.setFromCamera(titik, camera)
      const kena = sinar.intersectObjects(planet.map((p) => p.bola), false)[0]
      if (kena) onPilih(kena.object.name)
    }
    renderer.domElement.addEventListener('pointerdown', tekan)
    renderer.domElement.addEventListener('pointerup', lepas)

    const ukur = () => {
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(el.clientWidth, el.clientHeight)
      composer.setSize(el.clientWidth, el.clientHeight)
    }
    ukur()
    addEventListener('resize', ukur)

    renderer.setAnimationLoop((waktu) => {
      const selisih = lalu ? waktu - lalu : 0
      lalu = waktu
      matahari.rotation.y += selisih * 0.00005
      planet.forEach((p) => {
        if (jalan) p.sudut += selisih * 0.0003 * p.cepat * kendali.laju
        p.grup.position.set(Math.cos(p.sudut) * p.jarak, 0, Math.sin(p.sudut) * p.jarak)
        p.bola.rotation.y += selisih * 0.0002
        if (p.awan) p.awan.rotation.y += selisih * 0.00026
      })
      kontrol.update()
      composer.render()
    })

    return () => {
      removeEventListener('resize', ukur)
      renderer.setAnimationLoop(null)
      gsap.killTweensOf([camera.position, kontrol.target])
      kontrol.dispose()
      composer.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [onPilih])

  useEffect(() => fokus.current?.(terpilih), [terpilih])

  return <div ref={wadah} className="h-full w-full touch-none" />
}