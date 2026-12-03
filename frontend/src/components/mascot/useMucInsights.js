'use client';
import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { useForYouDecks } from '@/hooks/useForYouDecks';
import { mucSuggest } from '@/lib/mascot.mjs';
import { weeklyLine } from '@/lib/muc-brain.mjs';
import { SKILL, SKILL_PRACTICE, label } from '@/lib/practice-labels.mjs';

const WEEK_CHECK_KEY = 'vocab:muc:week-check';
const WEEK_SEEN_KEY = 'vocab:muc:week-seen';
const DECK_DAY_KEY = 'vocab:muc:deck-day';

const addDays = (ymd, n) => new Date(Date.parse(`${ymd}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function write(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

export function useMucInsights({ user, plan }) {
  const day = plan?.ngay || null;
  const scope = user?.id ? `${user.id}|` : '';

  const weekDay = useMemo(() => (day && user && read(WEEK_CHECK_KEY) !== `${scope}${day}` ? addDays(day, -7) : null), [day, user, scope]);
  const weekly = useQuery({
    queryKey: ['weekly-summary', weekDay],
    queryFn: () => apiFetch(`/api/v1/statistics/weekly-summary?ngay=${weekDay}`),
    enabled: !!weekDay,
    staleTime: 3600000,
    retry: false
  });

  useEffect(() => {
    const summary = weekly.data;
    if (!summary || !day) return;
    write(WEEK_CHECK_KEY, `${scope}${day}`);
    if (summary.tuanHienTai || read(WEEK_SEEN_KEY) === `${scope}${summary.tuNgay}`) return;
    write(WEEK_SEEN_KEY, `${scope}${summary.tuNgay}`);
    const line = weeklyLine(summary, code => label(SKILL, code), user?.emailXacThucAt);
    if (!line) return;
    const actions = [{ label: 'Xem tổng kết', href: '/tong-ket-tuan' }];
    if (line.skill && SKILL_PRACTICE[line.skill]) actions.unshift({ label: `Luyện ${label(SKILL, line.skill).toLowerCase()}`, href: `/luyen-tap?loaiBai=${SKILL_PRACTICE[line.skill]}` });
    else if (!summary.soNgayCoHoc) actions.unshift({ label: 'Học 5 phút', href: '/hom-nay' });
    mucSuggest({ text: line.text, ttl: 16000, topic: 'weekly', priority: 'high', once: true, actions });
  }, [weekly.data, day, scope, user?.emailXacThucAt]);

  const idle = !!plan && (plan.tongSoThe || 0) > 0 && !(plan.phienDangDo?.soChuaTraLoi > 0)
    && (plan.soQuaHan || 0) + (plan.soDenHan || 0) === 0 && !(plan.soMoiConLai > 0);
  const wantDecks = !!user && idle && !!day && read(DECK_DAY_KEY) !== `${scope}${day}`;
  const decks = useForYouDecks(3, { enabled: wantDecks });

  useEffect(() => {
    if (!wantDecks || !decks.data) return;
    write(DECK_DAY_KEY, `${scope}${day}`);
    const deck = decks.data.boThe?.[0];
    if (!deck) {
      mucSuggest({ text: 'Hết thẻ hôm nay rồi! Luyện lại các từ trong sổ tay cho chắc nhé?', ttl: 12000, topic: 'suggest-more', actions: [{ label: 'Luyện sổ tay', href: '/luyen-tap?nguon=SO_TAY' }, { label: 'Để sau', dismiss: true }] });
      return;
    }
    const why = decks.data.daChonChuDe && deck.tenChuDe ? `, đúng chủ đề ${deck.tenChuDe} bạn chọn` : '';
    mucSuggest({ text: `Hết thẻ hôm nay rồi! Thử bộ “${deck.ten}”${why} nhé?`, ttl: 14000, topic: 'suggest-deck', actions: [{ label: 'Xem bộ', href: `/thu-vien/${deck.id}` }, { label: 'Để sau', dismiss: true }] });
  }, [wantDecks, decks.data, day, scope]);
}
