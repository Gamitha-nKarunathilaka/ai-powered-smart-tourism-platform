import { useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const sections = [
  ['answer', 'Trip overview'], ['flight_results', 'Flights'],
  ['hotel_results', 'Accommodation'], ['itinerary', 'Itinerary'],
]

export default function AgentResult({ trip }) {
  const [tab, select] = useState('answer')
  const value = trip[tab]
  return (
    <section className="max-w-5xl mx-auto p-5 lg:p-9">
      <h2 className="text-xs font-bold uppercase tracking-widest text-cyan">Your travel plan</h2>
      <p className="my-4 text-sm text-slate-300 break-words">{trip.query}</p>
      <div className="flex flex-wrap border-b border-white/10">
        {sections.map(([id, label]) =>
          <button key={id} aria-pressed={id === tab} onClick={() => select(id)}
            className={'px-3 py-3 font-semibold text-sm border-b-2 ' +
              (id === tab ? 'text-cyan border-cyan' : 'text-slate-300 border-transparent')}>
            {label}
          </button>)}
      </div>
      <article className="plan-output">
        {typeof value === 'string' && value.trim()
          ? <Markdown remarkPlugins={[remarkGfm]} skipHtml components={{img: () => null}}>{value}</Markdown>
          : Array.isArray(value) && value.length ? value.map((item, i) =>
            <p key={i}>{typeof item === 'string' ? item : [item.title,item.snippet || item.content,item.url].filter(Boolean).join(' • ') || JSON.stringify(item)}</p>)
          : value && typeof value === 'object' && !Array.isArray(value)
            ? <pre>{JSON.stringify(value,null,2)}</pre> : 'No details were returned for this section.'}
      </article>
    </section>
  )
}
