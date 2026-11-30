'use client';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { fx } from '@/lib/fx';

const FALLBACK = [
  ['deadline', 'hạn chót'], ['budget', 'ngân sách'], ['invoice', 'hoá đơn'], ['schedule', 'lịch trình'],
  ['meeting', 'cuộc họp'], ['receipt', 'biên lai'], ['delay', 'sự chậm trễ'], ['customer', 'khách hàng'],
  ['refund', 'hoàn tiền'], ['colleague', 'đồng nghiệp'], ['contract', 'hợp đồng'], ['agenda', 'chương trình họp'],
  ['improve', 'cải thiện'], ['available', 'có sẵn'], ['reserve', 'đặt trước'], ['purchase', 'mua hàng']
];

function pool(client) {
  const words = new Map();
  const add = (tu, nghiaVi) => { if (tu && nghiaVi && !words.has(tu.toLowerCase())) words.set(tu.toLowerCase(), { tu, nghiaVi }); };
  const notebook = client.getQueryData(['notebook', 'muc']);
  (notebook?.items || []).forEach(item => add(item.tu, item.nghiaVi));
  client.getQueriesData({ queryKey: ['notebook'] }).forEach(([, data]) => (data?.items || []).forEach(item => add(item.tu, item.nghiaVi)));
  const mine = words.size;
  FALLBACK.forEach(([tu, nghiaVi]) => add(tu, nghiaVi));
  return { list: [...words.values()], mine };
}

function makeQuestion(client) {
  const { list, mine } = pool(client);
  const from = mine >= 2 ? list.slice(0, mine) : list;
  const target = from[Math.floor(Math.random() * from.length)];
  const others = list.filter(item => item.nghiaVi !== target.nghiaVi);
  const wrong = others[Math.floor(Math.random() * others.length)];
  const options = Math.random() < 0.5 ? [target.nghiaVi, wrong.nghiaVi] : [wrong.nghiaVi, target.nghiaVi];
  return { tu: target.tu, answer: target.nghiaVi, options, mine: mine >= 2 };
}

export function MucQuiz({ name = 'Mực', className = '' }) {
  const client = useQueryClient();
  const [question, setQuestion] = useState(() => makeQuestion(client));
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  const choose = (event, option) => {
    event.stopPropagation();
    if (picked) return;
    setPicked(option);
    const right = option === question.answer;
    fx.play(right ? 'correct' : 'wrong');
    if (right) setScore(value => value + 1);
  };

  const next = event => {
    event.stopPropagation();
    setQuestion(makeQuestion(client));
    setPicked(null);
  };

  const right = picked && picked === question.answer;
  return <div className={`muc-quiz ${className}`} onClick={event => event.stopPropagation()}>
    <p className="muc-quiz-q">Đố nhanh{question.mine ? ' từ sổ tay' : ''}: <strong lang="en">{question.tu}</strong> nghĩa là?</p>
    <div className="muc-quiz-options">
      {question.options.map(option => <button
        key={option}
        type="button"
        className={`muc-quiz-option${picked ? (option === question.answer ? ' is-right' : option === picked ? ' is-wrong' : '') : ''}`}
        onClick={event => choose(event, option)}
        disabled={!!picked}
      >{option}</button>)}
    </div>
    {picked && <p className="muc-quiz-result" role="status">
      {right ? `Chuẩn! ${name} vỗ tay 👏` : `Chưa đúng, là “${question.answer}” nhé.`}
      {score > 1 && ` · ${score} câu đúng`}
      <button type="button" className="muc-quiz-next" onClick={next}>Câu khác</button>
    </p>}
  </div>;
}
