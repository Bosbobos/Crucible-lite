import {useState} from 'react';
import {LAB_PRESETS} from './CurriculumLabModel';
import type {LabPreset} from './CurriculumLabModel';
import {MathText} from './MarkdownView';
import {ChoiceButtons} from './Choice';

const numberFormat = new Intl.NumberFormat('ru', {maximumSignificantDigits: 6});

function Experiment({preset}: {preset: LabPreset}) {
  const [parameter,min,max,step,initial] = preset.parameter;
  const [value,setValue] = useState(initial);
  const [observed,setObserved] = useState(false);
  const [mode,setMode] = useState(preset.modes?.options[0].value);
  return <section className="vault-exercise" aria-label={preset.title}>
    <h2>{preset.title}</h2>
    <MathText text={preset.prompt}/>
    <label>Ваш прогноз <input type="text" maxLength={300}/></label>
    {preset.modes&&mode&&<ChoiceButtons label={preset.modes.label} value={mode} onChange={setMode}
      options={preset.modes.options.map(option=>({value:option.value,label:<MathText text={option.label} inline/>}))}/>}
    <label>
      <MathText text={parameter} inline/> · <output>{numberFormat.format(value)}</output>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={event=>setValue(event.currentTarget.valueAsNumber)}/>
    </label>
    <div className="exercise-actions">
      <button type="button" onClick={()=>setObserved(true)}>Проверить прогноз</button>
    </div>
    {observed&&<>
      <dl aria-label="Результат" aria-live="polite">
        {preset.observe(value,mode).map(([label,result])=><div key={label}>
          <dt><MathText text={label} inline/></dt>
          <dd><MathText text={typeof result==='number'?numberFormat.format(Math.abs(result)<1e-14?0:result):result} inline/></dd>
        </div>)}
      </dl>
      <details><summary>Объяснение</summary><MathText text={preset.explanation}/></details>
    </>}
  </section>;
}

export function CurriculumLab({topicId}: {topicId: string}) {
  const preset = LAB_PRESETS[topicId];
  return preset ? <Experiment key={topicId} preset={preset}/> : null;
}
