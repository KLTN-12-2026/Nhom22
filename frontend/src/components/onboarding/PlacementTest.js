'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { Button, ErrorState } from '@/components/ui';
import { levelName } from '@/lib/level.mjs';
import styles from './PlacementTest.module.css';

export function PlacementTest({ onDone, onClose }) {
  const questions = useQuery({ queryKey: ['placement'], queryFn: () => apiFetch('/api/v1/learning/placement'), staleTime: Infinity, gcTime: 0 });
  const [answers, setAnswers] = useState([]);
  const grade = useMutation({
    mutationFn: traLoi => apiFetch('/api/v1/learning/placement', { method: 'POST', body: JSON.stringify({ traLoi }) }),
    onSuccess: result => onDone(result.trinhDoDeXuat)
  });
  const list = questions.data || [];
  const current = list[answers.length];

  const answer = nghiaVi => {
    const next = [...answers, { theId: current.theId, nghiaVi }];
    setAnswers(next);
    if (next.length === list.length) grade.mutate(next);
  };

  return (
    <div className={styles.test}>
      {questions.isLoading && <p role="status">Đang lấy 10 từ…</p>}
      {questions.error && <ErrorState description={questions.error.message} onRetry={questions.refetch} />}
      {questions.data && !list.length && <p role="status">Thư viện chưa đủ từ để kiểm tra. Bạn tự chọn mức ở trên.</p>}
      {current && (
        <fieldset className="fieldset">
          <legend>Từ {answers.length + 1}/{list.length}: <strong lang="en">{current.tu}</strong> nghĩa là gì?</legend>
          <div className={styles.options} key={current.theId}>
            {current.phuongAn.map(option => <Button key={option} type="button" variant="secondary" onClick={() => answer(option)}>{option}</Button>)}
            <Button type="button" variant="quiet" onClick={() => answer(null)}>Tôi không biết</Button>
          </div>
        </fieldset>
      )}
      {grade.isPending && <p role="status">Đang chấm…</p>}
      {grade.isSuccess && <p className="notice notice-success" role="status">Đúng {grade.data.soDung}/{grade.data.soCau} từ. Đề xuất: {levelName(grade.data.trinhDoDeXuat)}. Bạn vẫn đổi được ở trên.</p>}
      {grade.error && <ErrorState description={grade.error.message} onRetry={() => grade.mutate(answers)} />}
      <Button type="button" variant="quiet" onClick={onClose}>{grade.isSuccess ? 'Đóng bài kiểm tra' : 'Bỏ qua kiểm tra'}</Button>
    </div>
  );
}
