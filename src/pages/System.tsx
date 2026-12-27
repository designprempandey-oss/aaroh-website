import * as React from 'react'
import { Riffle, Laptop, Slow, Query } from '@lucasmarkes/hairline/react'
import { Card } from '@/components/kit'
import { PROBLEM_FIGS, ProductUI, DesignSystem, Aakar, Arambh, Shilpa, Sarathi } from '@/components/figures'
import { StudioScene } from '@/components/StudioScene'
import { SCENES } from '@/components/processScenes'

const plate = { ['--hairline-plate' as string]: 'var(--card)' } as React.CSSProperties
export function SystemPage() {
  return (
    <main id="main" tabIndex={-1} className="px-10 pb-20 pt-28 outline-none">
      <div className="grid grid-cols-4 gap-3" id="probs">{Object.values(PROBLEM_FIGS).flatMap(([P, S], i) => [<Card key={'p' + i} pad={false} className="p-3"><P accent="var(--hairline-edge)" /></Card>, <Card key={'s' + i} pad={false} className="p-3"><S accent="var(--orange)" hover={false} /></Card>])}</div>
      <div className="mt-3 grid grid-cols-2 gap-3" id="wide"><Card pad={false}><ProductUI accent="var(--blue)" /></Card><Card pad={false}><DesignSystem accent="var(--violet)" /></Card></div>
      <div className="mt-3 grid grid-cols-4 gap-3" id="plans">{[Aakar, Arambh, Shilpa, Sarathi].map((F, i) => <Card key={i} pad={false} className="p-3"><F accent={['var(--blue)', 'var(--rose)', 'var(--green)', 'var(--orange)'][i]} /></Card>)}{[Riffle, Laptop, Slow, Query].map((F, i) => <Card key={'l' + i} pad={false} className="p-3"><F intensity={0.85} style={plate} aria-label="figure" /></Card>)}</div>
      <div className="mt-3 grid grid-cols-3 gap-3" id="steps">{SCENES.map((S, i) => <Card key={i} pad={false} className="aspect-[600/360] p-3"><S /></Card>)}</div>
      <div className="mt-3 overflow-hidden rounded-card bg-orange" id="studio" style={{ '--hairline-plate': '#ff5600', '--hairline-hi': '#ffffff', '--hairline-edge': 'rgb(255 255 255 / .95)', '--hairline-mid': 'rgb(255 255 255 / .62)', '--hairline-lo': 'rgb(255 255 255 / .32)', '--accent': '#ffffff', '--hairline-stroke': '1' } as React.CSSProperties}><StudioScene className="w-full" /></div>
    </main>
  )
}
