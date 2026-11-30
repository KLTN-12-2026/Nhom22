'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { LAUNCH_EVENT, endLaunch, skipLaunch } from '@/lib/launch';
import { readMucName, skinVoice } from '@/lib/mascot.mjs';
import { MucFigure, useMucSkin, useMucSvg } from './MucFigure';
import { MucQuiz } from './MucQuiz';

const CHEERS = {
  learn: 'Lên đường học thôi!',
  review: 'Ôn lại cho nhớ lâu nào!',
  practice: 'Vào trận nào!',
  resume: 'Học tiếp chỗ dở nhé!'
};

export function MucLaunch() {
  const pathname = usePathname();
  const svg = useMucSvg();
  const skin = useMucSkin();
  const [run, setRun] = useState(null);
  const [phase, setPhase] = useState('idle');
  const startPath = useRef(null);
  const timers = useRef([]);

  const clearTimers = useCallback(() => { timers.current.forEach(clearTimeout); timers.current = []; }, []);
  const later = useCallback((fn, ms) => { timers.current.push(setTimeout(fn, ms)); }, []);

  const close = useCallback(() => {
    clearTimers();
    endLaunch();
    setPhase('out');
    later(() => { setPhase('idle'); setRun(null); }, 420);
  }, [clearTimers, later]);

  useEffect(() => {
    const onLaunch = e => {
      const d = e.detail || {};
      if (d.type === 'start') {
        clearTimers();
        startPath.current = window.location.pathname;
        setRun({ ...d, name: readMucName(), id: Date.now() });
        setPhase('run');
        later(() => setPhase(p => (p === 'run' ? 'wait' : p)), d.minMs + 40);
        later(close, 15000);
      } else if (d.type === 'go') {
        later(close, 6000);
      } else if (d.type === 'cancel') {
        close();
      }
    };
    window.addEventListener(LAUNCH_EVENT, onLaunch);
    return () => { window.removeEventListener(LAUNCH_EVENT, onLaunch); clearTimers(); };
  }, [clearTimers, later, close]);

  useEffect(() => {
    if ((phase === 'run' || phase === 'wait') && startPath.current && pathname !== startPath.current) {
      startPath.current = null;
      later(close, 120);
    }
  }, [pathname, phase, close, later]);

  useEffect(() => {
    if (phase !== 'run' && phase !== 'wait') return;
    const onKey = e => { if (e.key === 'Escape') { skipLaunch(); setPhase('wait'); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  if (!run || phase === 'idle') return null;

  const skip = () => { skipLaunch(); setPhase('wait'); };

  return (
    <div
      key={run.id}
      className={`muc-launch is-${run.mode} is-${phase}`}
      data-kind={run.kind}
      onClick={skip}
      role="status"
      aria-live="polite"
    >
      <span className="muc-launch-lines" aria-hidden="true"><i /><i /><i /><i /></span>
      <div className="muc-launch-band">
        <div className="muc-launch-text">
          <p className="muc-launch-title">{run.title}</p>
          {run.detail && <p className="muc-launch-detail">{run.detail}</p>}
          <p className="muc-launch-cheer">
            {phase === 'wait' ? 'Đang chuẩn bị…' : `${run.name}: ${skinVoice(skin).launch || CHEERS[run.kind] || CHEERS.learn}`}
          </p>
        </div>
      </div>
      {phase === 'wait' && <MucQuiz name={run.name} className="is-launch" />}
      <span className="muc-launch-dash" data-muc-skin={skin} aria-hidden="true"><MucFigure skin={skin} svg={svg} /></span>
      <span className="muc-launch-rest" data-muc-skin={skin} aria-hidden="true"><MucFigure skin={skin} svg={svg} /></span>
    </div>
  );
}
