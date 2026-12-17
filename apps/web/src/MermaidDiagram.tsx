import {useEffect, useId, useState} from 'react';
import mermaid from 'mermaid';
import './mermaid-diagram.css';

let initialized = false;

/** Единая инициализация Mermaid в палитре Crucible (токены tokens.css). */
function ensureMermaidInit() {
  if (initialized) return;
  initialized = true;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: '"Onest", system-ui, sans-serif',
    themeVariables: {
      fontFamily: '"Onest", system-ui, sans-serif',
      fontSize: '14px',
      background: '#FFFDF8',
      primaryColor: '#FBF6EA',
      primaryTextColor: '#1F2A31',
      primaryBorderColor: '#B9AE98',
      secondaryColor: '#F2F4F0',
      secondaryTextColor: '#1F2A31',
      secondaryBorderColor: '#C9D0C6',
      tertiaryColor: '#EFF1F5',
      tertiaryTextColor: '#1F2A31',
      tertiaryBorderColor: '#C5CBD8',
      mainBkg: '#FBF6EA',
      nodeBorder: '#B9AE98',
      clusterBkg: '#F7F5EF',
      clusterBorder: '#CFC7B6',
      defaultLinkColor: '#8C8576',
      lineColor: '#8C8576',
      edgeLabelBackground: '#FFFDF8',
      titleColor: '#1F2A31',
      textColor: '#1F2A31',
      actorBkg: '#FBF7EE',
      actorBorder: '#B9AE98',
      actorTextColor: '#1F2A31',
      actorLineColor: '#CFC6B4',
      signalColor: '#5C6868',
      signalTextColor: '#1F2A31',
      labelBoxBkgColor: '#FAF8F2',
      labelBoxBorderColor: '#CFC7B6',
      labelTextColor: '#3C474C',
      loopTextColor: '#3C474C',
      noteBkgColor: '#FCF6E8',
      noteBorderColor: '#D6BA80',
      noteTextColor: '#3C474C',
      activationBkgColor: '#F5EFE6',
      activationBorderColor: '#C9A25A',
      sequenceNumberColor: '#FFFDF8',
      fillType0: '#FBF6EA',
      fillType1: '#F2F4F0',
      fillType2: '#EFF1F5',
      fillType3: '#FAF0EE',
    },
    flowchart: {
      useMaxWidth: true,
      curve: 'basis',
      padding: 14,
    },
    sequence: {
      useMaxWidth: true,
      mirrorActors: false,
    },
  });
}

export function MermaidDiagram({text}: {text: string}) {
  const reactId = useId();
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const source = text.trim();
    if (!source) {
      setSvg(null);
      setFailed(true);
      return;
    }
    ensureMermaidInit();
    const safeId = 'crucible-mmd-' + reactId.replace(/[^a-zA-Z0-9_-]/g, '');
    setFailed(false);
    mermaid.render(safeId, source).then(
      result => {
        if (!cancelled) setSvg(result.svg);
      },
      () => {
        if (!cancelled) {
          setSvg(null);
          setFailed(true);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [text, reactId]);

  if (failed) {
    return (
      <figure className="mermaid-diagram is-fallback" data-theory-ui="true">
        <pre><code>{text}</code></pre>
      </figure>
    );
  }

  return (
    <figure className="mermaid-diagram" data-theory-ui="true" aria-label="Схема">
      {svg ? (
        <div className="mermaid-diagram-svg" dangerouslySetInnerHTML={{__html: svg}}/>
      ) : (
        <div className="mermaid-diagram-loading" role="status" aria-busy="true">Построение схемы…</div>
      )}
    </figure>
  );
}
