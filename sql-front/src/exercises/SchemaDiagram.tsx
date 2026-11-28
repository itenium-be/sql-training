import { useEffect, useRef, useState } from "react";
import { diagrams, toMermaid } from "./diagrams";
import { cssVar, themes, type ThemeName } from "../event";

function themeVariables() {
  const theme = document.documentElement.dataset.theme as ThemeName | undefined;
  return {
    darkMode: themes[theme ?? 'devfest']?.mode !== 'light',
    fontFamily: cssVar('--df-font'),
    background: cssVar('--df-bg-raised'),
    mainBkg: cssVar('--df-surface'),
    primaryColor: cssVar('--df-surface'),
    primaryBorderColor: cssVar('--df-border'),
    nodeBorder: cssVar('--df-border'),
    primaryTextColor: cssVar('--df-strong'),
    textColor: cssVar('--df-text'),
    titleColor: cssVar('--df-accent'),
    lineColor: cssVar('--df-accent-2'),
    tertiaryColor: cssVar('--df-bg'),
  };
}

export function SchemaDiagram({ game }: { game: string }) {
  const model = diagrams[game];
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!model) return;
    let active = true;
    (async () => {
      try {
        const mermaid = (await import('mermaid')).default;
        mermaid.initialize({ startOnLoad: false, theme: 'base', themeVariables: themeVariables(), er: { useMaxWidth: true } });
        const { svg } = await mermaid.render(`df-er-${game}`, toMermaid(model));
        if (active && host.current) host.current.innerHTML = svg;
      } catch (err) {
        console.error('Could not render schema diagram', err);
        if (active) setFailed(true);
      }
    })();
    return () => { active = false; };
  }, [game, model]);

  if (!model) {
    return <p className="df-diagram-empty">No diagram for this game.</p>;
  }
  if (failed) {
    return <p className="df-diagram-empty">Could not render the diagram.</p>;
  }
  return <div className="df-diagram" ref={host} />;
}
