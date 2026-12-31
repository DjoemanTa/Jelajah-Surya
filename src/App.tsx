import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Scene from './Scene'
import { PLANET } from './planet'
import Panel from './Panel'
import Kuis from './Kuis'

export default function App() {
  const [terpilih, setTerpilih] = useState<string | null>(null)
  const kartu = useRef<HTMLDivElement>(null)
  const info = PLANET.find((p) => p.nama === terpilih)

  useEffect(() => {
    if (kartu.current) gsap.fromTo(kartu.current, { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 })
  }, [terpilih])

  return (
    <main className="relative h-dvh bg-black">
      <Scene terpilih={terpilih} onPilih={setTerpilih} />
      <h1 className="pointer-events-none absolute top-4 left-4 text-2xl font-bold text-amber-300">
        JelajahSurya
      </h1>
      {info && (
        <div ref={kartu} className="absolute inset-x-4 bottom-4 rounded-xl bg-slate-900/95 p-4 text-slate-100">
          <h2 className="text-xl font-bold text-amber-300">{info.nama}</h2>
          <p className="mt-1">{info.fakta}</p>
          <button onClick={() => setTerpilih(null)} className="mt-3 w-full rounded-lg bg-amber-400 py-2 font-semibold text-slate-900">
            Kembali
          </button>
        </div>
      )}
      <Panel />
      <Kuis />
    </main>
  )
}