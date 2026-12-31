import { useState } from 'react'

type Soal = { tanya: string; pilihan: string[] }

export default function Kuis() {
  const [soal, setSoal] = useState<Soal[] | null>(null)
  const [jawaban, setJawaban] = useState<number[]>([])
  const [nama, setNama] = useState('')
  const [hasil, setHasil] = useState<{ nilai: number; papan: [string, number][] } | null>(null)
  const [pesan, setPesan] = useState('')

  async function ambil(url: string, opsi?: RequestInit) {
    const r = await fetch(url, opsi)
    if (!r.ok) throw new Error()
    return r.json()
  }
  const gagal = () => setPesan('Server kuis belum tersambung.')

  async function mulai() {
    setHasil(null); setJawaban([]); setPesan('')
    try { setSoal(await ambil('/api/soal')) } catch { gagal() }
  }

  async function kirim() {
    try {
      const { nilai } = await ambil('/api/jawab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama: nama.trim(), jawaban }),
      })
      setHasil({ nilai, papan: await ambil('/api/skor') })
    } catch { gagal() }
  }

  const lengkap = soal && soal.every((_, i) => jawaban[i] !== undefined) && nama.trim()

  if (!soal) return (
    <div className="absolute top-4 right-4 text-right">
      <button onClick={mulai} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white">Kuis</button>
      <p className="text-xs text-red-300">{pesan}</p>
    </div>
  )

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto bg-slate-950 p-4 text-slate-100">
      <button onClick={() => setSoal(null)} className="text-amber-300">← Tutup</button>
      {hasil ? (
        <>
          <h2 className="mt-4 text-3xl font-bold">Nilai: {hasil.nilai}</h2>
          <ol className="mt-4 list-decimal pl-6">
            {hasil.papan.map(([n, s], i) => <li key={i}>{n}: {s}</li>)}
          </ol>
        </>
      ) : (
        <>
          {soal.map((s, i) => (
            <div key={s.tanya} className="mt-4">
              <p className="font-semibold">{s.tanya}</p>
              {s.pilihan.map((p, j) => (
                <button key={p} onClick={() => { const b = [...jawaban]; b[i] = j; setJawaban(b) }}
                  className={`mt-2 block w-full rounded-lg p-2 text-left ${jawaban[i] === j ? 'bg-amber-400 text-slate-900' : 'bg-slate-800'}`}>
                  {p}
                </button>
              ))}
            </div>
          ))}
          <input value={nama} onChange={(e) => setNama(e.target.value)} maxLength={20} placeholder="Namamu" className="mt-4 w-full rounded-lg bg-slate-800 p-2" />
          <button disabled={!lengkap} onClick={kirim} className="mt-3 w-full rounded-lg bg-emerald-600 py-2 font-semibold disabled:opacity-40">Kirim</button>
          <p className="text-red-300">{pesan}</p>
        </>
      )}
    </div>
  )
}