import { Button } from "react-bootstrap";
import { event } from "./event";
import { ArrowIcon, BoltIcon, CalendarIcon, CheckIcon, CodeIcon, DatabaseIcon, HexagonIcon, LeafIcon } from "./layout/Icons";

export function Intro({onStart}: {onStart: () => void}) {
  return (
    <main className="df-intro">
      <div className="df-intro-deco" style={{top: '8%', left: '6%'}}><DatabaseIcon size={120} /></div>
      <div className="df-intro-deco" style={{top: '30%', right: '8%'}}><HexagonIcon size={220} /></div>
      <div className="df-intro-deco" style={{bottom: '10%', left: '12%'}}><HexagonIcon size={140} /></div>

      <div className="df-pill df-eyebrow">
        <CalendarIcon size={18} />
        <span>{event.date} · {event.venue}</span>
      </div>

      <h1 className="df-title">
        <span className="df-title-plain">SQL Showdown</span>
        <span className="df-gradient-1">{event.name}</span>
        <span className="df-gradient-2">Edition.</span>
      </h1>

      <p className="df-lead">
        Live SQL challenges on Postgres &amp; SQL Server.
      </p>

      <Stamps />

      <Button variant="primary" className="df-cta" onClick={onStart}>
        Let's start <ArrowIcon />
      </Button>

      <div className="df-footer">Brought to you by <a href="https://itenium.be" target="_blank" rel="noreferrer"><strong>itenium</strong></a></div>
    </main>
  );
}

const STAMPS = [
  {label: 'CORRECT', sub: 'RIGHT ANSWER', color: 'var(--df-success)', rotate: -7, Icon: CheckIcon},
  {label: 'FASTEST', sub: 'FIRST TO SOLVE', color: 'var(--df-accent)', rotate: 4, Icon: BoltIcon},
  {label: 'SHORTEST', sub: 'FEWEST CHARS', color: 'var(--df-cta-1)', rotate: -3, Icon: CodeIcon},
  {label: 'LEANEST', sub: 'FEWEST READS', color: 'var(--df-highlight)', rotate: 6, Icon: LeafIcon},
];

function Stamps() {
  return (
    <div className="df-stamps">
      {STAMPS.map(({label, sub, color, rotate, Icon}) => (
        <div key={label} className="df-stamp" style={{color, transform: `rotate(${rotate}deg)`}}>
          <Icon />
          <b>{label}</b>
          <small>{sub}</small>
        </div>
      ))}
    </div>
  );
}
