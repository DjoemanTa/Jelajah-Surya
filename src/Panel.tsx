import { useState } from 'react'
import { DATA, waktu } from './data'

const LAJU: [string, number][] = [['Jeda', 0], ['0.5×', 0.5], ['1×', 1], ['4×', 4]]
const BARIS = ['Diameter (km)', 'Jarak (juta km)', 'Suhu (°C)']

export default function Panel() {
  const [laju, setLaju] = useState(1)
  const [buka, setBuka] = useState(false)
  const [a, setA] = useState('Bumi')
  const [b, setB] = useState('Mars')
  const tombol = 'rounded-lg px-3 py-2 text-sm font-semibold'

  return (
    <>
      <div className="absolute top-16 left-4 flex flex-wrap gap-2">
        {LAJU.map(([label, nilai]) => (
          <button key={label} onClick={() => { waktu.laju = nilai; setLaju(nilai) }}
            className={`${tombol} ${laju === nilai ? 'bg-amber-400 text-slate-900' : 'bg-slate-800 text-slate-100'}`}>
            {label}
          </button>
        ))}
        <button onClick={() => setBuka(!buka)} className={`${tombol} bg-sky-700 text-white`}>
          {buka ? 'Tutup' : 'Bandingkan'}
        </button>
      </div>

      {buka && (
        <div className="absolute inset-x-4 bottom-4 z-10 rounded-xl bg-slate-900 p-4 text-slate-100">
          <div className="grid grid-cols-2 gap-2">
            {([[a, setA], [b, setB]] as const).map(([nilai, ubah], i) => (
              <select key={i} value={nilai} onChange={(e) => ubah(e.target.value)} className="rounded-lg bg-slate-800 p-2">
                {Object.keys(DATA).map((n) => <option key={n}>{n}</option>)}
              </select>
            ))}
          </div>
          {BARIS.map((judul, i) => (
            <div key={judul} className="mt-3 text-center">
              <p className="text-xs text-slate-400">{judul}</p>
              <div className="grid grid-cols-2 font-bold">
                <span>{DATA[a][i].toLocaleString('id-ID')}</span>
                <span>{DATA[b][i].toLocaleString('id-ID')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}