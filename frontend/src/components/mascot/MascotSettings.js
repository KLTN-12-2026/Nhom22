'use client';
import { useState } from 'react';
import { DEFAULT_NAME, MUC_SKINS, mucSay, readMucName, readMucSettings, readMucSkin, saveMucName, saveMucSettings, saveMucSkin, seasonInfo, skinLabel } from '@/lib/mascot.mjs';
import { Icon } from '@/components/ui';
import { launchEnabled, setLaunchEnabled } from '@/lib/launch';
import { MucFigure, useMucSvg } from './MucFigure';
import { TALK_LEVELS, readTalkLevel, saveTalkLevel } from '@/lib/muc-brain.mjs';

const GROUPS = [...new Set(MUC_SKINS.map(skin => skin.group))];
const SKIN_LINES = {
  muc: 'Về lại bộ quen thuộc, gọn gàng mà học!',
  'gau-truc': 'Gấu trúc ôn bài, chậm mà chắc nhé!',
  'tham-tu': 'Từ khó nào cũng bị mình lần ra!',
  'rap-chieu': 'Diễn! Mỗi từ là một cảnh quay.',
  'khung-long': 'Đi thám hiểm vùng từ vựng mới thôi!',
  'dai-duong': 'Lặn sâu vào nghĩa của từ nào!',
  'phi-hanh-gia': 'Bay lên, vốn từ cũng phải bay cao!',
  pixel: 'Lên level từng thẻ một!',
  robot: 'Đã nạp chế độ học siêu chăm chỉ.',
  'nha-giao': 'Áo dài tri ân thầy cô đây!',
  tet: 'Năm mới học thêm thật nhiều từ mới!',
  'phu-nu': 'Tặng bạn một bông hồng, học vui nhé!',
  'thieu-nhi': 'Bóng bay cho bạn nhỏ chăm học!',
  noel: 'Ho ho ho, quà là một chuỗi ngày học!'
};

function persist(fn, setStatus) {
  try { fn(); setStatus(''); return true; } catch { setStatus('Trình duyệt đang chặn lưu thiết lập.'); return false; }
}

export function MascotSettings() {
  const svg = useMucSvg();
  const [name, setName] = useState(readMucName);
  const [settings, setSettings] = useState(readMucSettings);
  const [skinState, setSkinState] = useState(() => readMucSkin());
  const [status, setStatus] = useState('');
  const [launch, setLaunch] = useState(launchEnabled);
  const [talk, setTalk] = useState(readTalkLevel);
  const shown = name || DEFAULT_NAME;
  const season = seasonInfo();
  const wearing = skinState.skin;

  const submit = event => {
    event.preventDefault();
    try {
      const saved = saveMucName(name);
      setName(saved);
      setStatus(`Đã lưu. Bạn học của bạn giờ tên là ${saved}.`);
    } catch {
      setStatus('Trình duyệt đang chặn lưu thiết lập.');
    }
  };

  const toggle = (key, value) => {
    if (persist(() => saveMucSettings({ [key]: value }), setStatus)) setSettings(current => ({ ...current, [key]: value }));
  };

  const toggleLaunch = on => {
    if (persist(() => setLaunchEnabled(on), setStatus)) setLaunch(on);
  };

  const pickSkin = id => {
    const patch = season.active && skinState.auto && id !== season.skin ? { skin: id, auto: false } : { skin: id };
    if (!persist(() => saveMucSkin(patch), setStatus)) return;
    setSkinState(readMucSkin());
    mucSay(SKIN_LINES[id] || 'Bộ mới đây!', 'success');
  };

  const pickRandom = () => {
    const pool = MUC_SKINS.filter(skin => skin.id !== wearing);
    pickSkin(pool[Math.floor(Math.random() * pool.length)].id);
  };

  const pickTalk = level => {
    if (!persist(() => saveTalkLevel(level), setStatus)) return;
    setTalk(level);
    if (level !== 'it') mucSay(level === 'nhieu' ? 'Yay, mình sẽ trò chuyện nhiều hơn!' : 'Ok, mình nói vừa đủ thôi nhé.', 'success', 5000, { priority: 'high', topic: 'talk-level' });
  };

  const toggleAuto = on => {
    if (persist(() => saveMucSkin({ auto: on }), setStatus)) setSkinState(readMucSkin());
  };

  const seasonNote = season.active
    ? `Đang dịp ${skinLabel(season.skin)} (${season.range}).`
    : `Dịp tới: ${skinLabel(season.skin)} (${season.range}).`;

  return <section className="speech-settings muc-settings" aria-labelledby="muc-settings-title">
    <h2 id="muc-settings-title">Bạn học {shown}</h2>
    <p className="field-hint">Linh vật nhắc lịch ôn, báo thẻ đến hạn và tra từ giúp bạn. Thiết lập lưu trên trình duyệt này.</p>

    <div className="muc-id">
      <figure className="muc-id-figure" data-muc-skin={wearing}>
        <MucFigure skin={wearing} svg={svg} />
        <figcaption>{skinLabel(wearing)}</figcaption>
      </figure>
      <form onSubmit={submit} className="muc-id-form">
        <label className="field-label" htmlFor="muc-name">Tên bạn học</label>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <input id="muc-name" className="input" maxLength={24} autoComplete="off" value={name} onChange={event => setName(event.target.value)} placeholder={DEFAULT_NAME} />
          <button type="submit" className="btn btn-edit muc-save">Lưu tên</button>
        </div>
        {skinState.season && skinState.auto && skinState.chosen !== skinState.skin
          ? <p className="field-hint">{shown} đang mặc đồ {skinLabel(skinState.skin)} theo dịp lễ. Hết dịp sẽ về bộ {skinLabel(skinState.chosen)}.</p>
          : <p className="field-hint">Chọn trang phục bên dưới, {shown} đổi ngay.</p>}
      </form>
    </div>

    <fieldset className="muc-skins">
      <legend className="field-label">Trang phục</legend>
      {GROUPS.map(group => <div key={group} className="muc-skin-group">
        <p className="muc-skin-group-title">{group}</p>
        <div className="muc-skin-grid" role="radiogroup" aria-label={`Trang phục ${group}`}>
          {MUC_SKINS.filter(skin => skin.group === group).map(skin => {
            const on = wearing === skin.id;
            const hint = season.skin === skin.id ? (season.active ? 'Đang dịp' : 'Sắp tới') : null;
            return <button
              key={skin.id}
              type="button"
              role="radio"
              aria-checked={on}
              className={`muc-skin${on ? ' is-on' : ''}`}
              title={skin.note}
              onClick={() => pickSkin(skin.id)}
            >
              <span className="muc-skin-figure" data-muc-skin={skin.id} aria-hidden="true"><MucFigure skin={skin.id} svg={svg} /></span>
              <span className="muc-skin-name">{skin.label}</span>
              {hint && <span className="muc-skin-tag">{hint}</span>}
              {on && <Icon name="check" className="muc-skin-check" />}
            </button>;
          })}
        </div>
      </div>)}
      <div className="muc-skin-tools">
        <button type="button" className="btn btn-secondary btn-sm" onClick={pickRandom}><Icon name="sparkles" />Chọn ngẫu nhiên</button>
      </div>
    </fieldset>

    <fieldset className="muc-talk">
      <legend className="field-label">Mức nói chuyện của {shown}</legend>
      <div className="muc-talk-options" role="radiogroup" aria-label="Mức nói chuyện">
        {TALK_LEVELS.map(level => <label key={level.id} className={`muc-talk-option${talk === level.id ? ' is-on' : ''}`}>
          <input type="radio" name="muc-talk" value={level.id} checked={talk === level.id} onChange={() => pickTalk(level.id)} />
          <span className="muc-talk-label">{level.label}</span>
          <span className="muc-talk-note">{level.note}</span>
        </label>)}
      </div>
      <p className="field-hint">Bấm “Để sau” 3 lần với một loại gợi ý thì {shown} tự im loại đó 1 tuần. {shown} không chen vào khi bạn đang gõ.</p>
    </fieldset>

    <label className="choice">
      <input type="checkbox" checked={skinState.auto} onChange={event => toggleAuto(event.target.checked)} />
      <span className="bubble box" aria-hidden="true"><Icon name="check" className="box-check" /></span>
      <span>Tự mặc đồ theo dịp lễ (Tết, 8/3, 1/6, 20/10, 20/11, Noel). {seasonNote}</span>
    </label>
    <label className="choice">
      <input type="checkbox" checked={!settings.collapsed} onChange={event => toggle('collapsed', !event.target.checked)} />
      <span className="bubble box" aria-hidden="true"><Icon name="check" className="box-check" /></span>
      <span>Hiện {shown} cỡ lớn ở góc màn hình (tắt thì thu nhỏ)</span>
    </label>
    <label className="choice">
      <input type="checkbox" checked={settings.selectLookup} onChange={event => toggle('selectLookup', event.target.checked)} />
      <span className="bubble box" aria-hidden="true"><Icon name="check" className="box-check" /></span>
      <span>Bôi đen từ tiếng Anh thì hiện nút tra nghĩa</span>
    </label>
    <label className="choice">
      <input type="checkbox" checked={launch} onChange={event => toggleLaunch(event.target.checked)} />
      <span className="bubble box" aria-hidden="true"><Icon name="check" className="box-check" /></span>
      <span>{shown} lao qua màn hình khi bắt đầu học, ôn hoặc luyện tập</span>
    </label>
    <p className="field-hint" role="status">{status}</p>
  </section>;
}
