import { memo } from 'react';
import { PROCESS_STEPS } from '@/data/process';
import type { ProcessStep } from '@/types';
import './Process.css';

interface StepProps {
  step: ProcessStep;
  isLast: boolean;
}

const Step = memo(function Step({ step, isLast }: StepProps) {
  return (
    <div
      className="process-step"
      data-reveal
    >
      <div className="process-step__num">{step.num}</div>
      <div className="process-step__body">
        <div className="process-step__icon">{step.icon}</div>
        <h3 className="process-step__title">{step.title}</h3>
        <p className="process-step__desc">{step.desc}</p>
        <ul className="process-step__tools">
          {step.tools.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      {!isLast && <div className="process-step__connector" />}
    </div>
  );
});

export default function Process() {
  return (
    <section className="process" id="process">
      <div className="process__header">
        <p className="section-eyebrow" data-reveal="left">
          <span className="eyebrow-line" />
          My Process
        </p>
        <h2 className="section-title" data-reveal>
          How great design
          <br />
          <em>gets made</em>
        </h2>
      </div>

      <div className="process__steps">
        {PROCESS_STEPS.map((s, i) => (
          <Step key={s.num} step={s} isLast={i === PROCESS_STEPS.length - 1} />
        ))}
      </div>
    </section>
  );
}
