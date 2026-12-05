import {MathText} from './MarkdownView';

/** Лист интерактивной схемы теории: шапка с eyebrow и заголовком, ниже тело виджета. */
export type ShellProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
};

export function WidgetShell({eyebrow, title, subtitle, children}: ShellProps) {
  return (
    <section className="asd-widget theory-interactive desk-frame" data-theory-ui="true" aria-label={title}>
      <header className="asd-widget-head theory-interactive-head">
        <span className="asd-widget-eyebrow">{eyebrow}</span>
        <h4 className="asd-widget-title"><span className="theory-interactive-mark" aria-hidden="true">✦</span><MathText text={title} inline/></h4>
        {subtitle && <p className="asd-widget-subtitle"><MathText text={subtitle} inline/></p>}
      </header>
      <div className="asd-widget-body">{children}</div>
    </section>
  );
}
