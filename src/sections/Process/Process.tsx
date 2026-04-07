import { memo } from 'react';
import { useInView } from 'react-intersection-observer';
import { PROCESS_STEPS } from '@/data/process';
import type { ProcessStep } from '@/types';
import './Process.css';

interface StepProps {
  step: ProcessStep;
  index: number;
  isLast: boolean;
}

const Step = memo(function Step({ step, index, isLast }: StepProps) {
  const { ref, inView } = useInView({ threshold: 0.2, triggerOnce: true });

  return (
    <div
      ref={ref}
      className={`process-step ${inView ? 'in-view' : ''}`}
      style={{ '--delay': `${index * 0.15}s` } as React.CSSProperties}
    >
      <div className="process-step__num">{step.num}</div>
      <div className="process-step__body">
        <div className="process-step__icon">{step.icon}</div>
        <h3 className="process-step__title">{step.title}</h3>
        <p className="process-step__desc">{step.desc}</p>
        <div className="process-step__tools">
          {step.tools.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
      {!isLast && <div className="process-step__connector" />}
    </div>
  );
});

export default function Process() {
  const { ref, inView } = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <section className="process" id="process">
      <div className="process__header" ref={ref}>
        <p className={`section-eyebrow ${inView ? 'in-view' : ''}`}>
          <span className="eyebrow-line" />
          My Process
        </p>
        <h2 className={`section-title ${inView ? 'in-view' : ''}`}>
          How great design
          <br />
          <em>gets made</em>
        </h2>
      </div>

      <div className="process__steps">
        {PROCESS_STEPS.map((s, i) => (
          <Step key={s.num} step={s} index={i} isLast={i === PROCESS_STEPS.length - 1} />
        ))}
      </div>
    </section>
  );
}
