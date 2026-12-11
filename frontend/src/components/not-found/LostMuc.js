import styles from './NotFound.module.css';

/**
 * LostMuc — Mực (linh vật VocabLearning) trong vai "thám tử đi lạc", cầm kính lúp.
 *
 * Component thuần hiển thị: mọi trạng thái do NotFoundScene điều khiển.
 * Hình học thân/vây/xúc tu/bút chì lấy từ `public/mascot.svg` để giữ đúng nhận diện;
 * phần mắt được vẽ lại với con ngươi đặt giữa tròng để có thể di chuyển theo chuột.
 *
 * @param {object} props
 * @param {'idle'|'surprised'|'happy'|'dizzy'} props.mood  Biểu cảm hiện tại.
 * @param {boolean} props.blinking  true trong ~140ms khi chớp mắt.
 * @param {import('react').Ref<SVGGElement>} props.pupilsRef  Nhóm con ngươi, Scene đổi transform trực tiếp (không re-render).
 */
export function LostMuc({ mood = 'idle', blinking = false, pupilsRef }) {
  const showPupils = mood === 'idle' || mood === 'surprised';

  return (
    <svg
      className={styles.mucSvg}
      viewBox="-8 -18 190 180"
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-mood={mood}
    >
      {/* Xúc tu: mỗi chiếc vẫy lệch pha nhau (animation-delay trong CSS) */}
      <g className={styles.tentacles} fill="#3549BB">
        <path className={styles.tentacle} d="M42 107c-17 16-17 33-5 34 9 1 10-14 20-18l-15-16Z" />
        <path className={styles.tentacle} d="M61 116c-12 24-7 34 3 32 8-2 8-17 15-25l-18-7Z" />
        <path className={styles.tentacle} d="M98 116c12 24 7 34-3 32-8-2-8-17-15-25l18-7Z" />
        <path className={styles.tentacle} d="M117 107c17 16 17 33 5 34-9 1-10-14-20-18l15-16Z" />
      </g>

      {/* Vây xanh ngọc */}
      <path className={styles.fins} d="M37 55C14 57 20 88 39 91l9-21-11-15ZM123 55c23 2 17 33-2 36l-9-21 11-15Z" fill="#24A5A0" />

      {/* Thân + phần bụng đậm */}
      <path d="M80 19c28 0 48 21 48 60 0 31-14 49-48 49S32 110 32 79c0-39 20-60 48-60Z" fill="#5368DC" />
      <path d="M38 82c1 27 13 39 42 39s41-12 42-39c1 30-13 46-42 46S37 112 38 82Z" fill="#3549BB" />

      {/* Chỏm bút chì trên đầu */}
      <g className={styles.pencil}>
        <path d="m85 22 10-16 8 7-9 14-9-5Z" fill="#F1B434" />
        <path d="m95 6 3-5 5 12-8-7Z" fill="#FDF6DD" />
      </g>

      {/* Mắt */}
      <g className={styles.eyes} data-blink={blinking ? 'true' : undefined}>
        <ellipse cx="60" cy="66" rx="15" ry="18" fill="#FFFCF2" />
        <ellipse cx="100" cy="66" rx="15" ry="18" fill="#FFFCF2" />

        {showPupils && (
          <g ref={pupilsRef} className={styles.pupils} fill="#202B50">
            <ellipse cx="60" cy="68" rx={mood === 'surprised' ? 4.5 : 6} ry={mood === 'surprised' ? 6.5 : 9} />
            <ellipse cx="100" cy="68" rx={mood === 'surprised' ? 4.5 : 6} ry={mood === 'surprised' ? 6.5 : 9} />
            <circle cx="62.5" cy="64" r="2" fill="#fff" />
            <circle cx="102.5" cy="64" r="2" fill="#fff" />
          </g>
        )}

        {/* Mắt cười ^ ^ khi người dùng rê vào một đáp án */}
        {mood === 'happy' && (
          <path d="M51 70q9-12 18 0M91 70q9-12 18 0" stroke="#202B50" strokeWidth="4.5" strokeLinecap="round" />
        )}

        {/* Mắt xoáy khi bị chọc quá nhiều */}
        {mood === 'dizzy' && (
          <g className={styles.spirals} stroke="#202B50" strokeWidth="2.6" strokeLinecap="round">
            <path d="M60 66m-1.5 0a1.5 1.5 0 1 1 3 0a4 4 0 1 1-8 0a6.5 6.5 0 1 1 13 0a9 9 0 1 1-18 0" />
            <path d="M100 66m-1.5 0a1.5 1.5 0 1 1 3 0a4 4 0 1 1-8 0a6.5 6.5 0 1 1 13 0a9 9 0 1 1-18 0" />
          </g>
        )}
      </g>

      {/* Lông mày: nhíu lo lắng khi idle, nhướng lên khi ngạc nhiên */}
      <g className={styles.brows} stroke="#253882" strokeWidth="4" strokeLinecap="round">
        {mood === 'surprised' || mood === 'dizzy'
          ? <path d="M48 38q8-5 16-2M96 36q8-3 16 2" />
          : mood === 'happy'
            ? <path d="m48 44 16-2M96 42l16 2" />
            : <path d="m48 45 16-6M96 39l16 6" />}
      </g>

      {/* Má hồng */}
      <ellipse cx="44" cy="85" rx="7" ry="4" fill="#F4AB91" />
      <ellipse cx="116" cy="85" rx="7" ry="4" fill="#F4AB91" />

      {/* Miệng theo biểu cảm */}
      {mood === 'happy' && (
        <>
          <path d="M69 84c3 10 19 10 22 0" fill="#202B50" />
          <path d="M73 85h14" stroke="#FFFCF2" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {mood === 'surprised' && <ellipse cx="80" cy="90" rx="6" ry="7.5" fill="#202B50" />}
      {mood === 'dizzy' && (
        <path d="M68 91q3-4 6 0t6 0 6 0 6 0" stroke="#202B50" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {mood === 'idle' && <path d="M71 91q9-7 18 0" stroke="#202B50" strokeWidth="4" strokeLinecap="round" />}

      {/* Xúc tu phải cầm kính lúp, cả cụm đung đưa quanh điểm "vai" */}
      <g className={styles.magnifier}>
        <path d="M118 96q12 4 22-6" stroke="#3549BB" strokeWidth="10" strokeLinecap="round" />
        <path d="M139 92 152 76" stroke="#7A5A33" strokeWidth="7" strokeLinecap="round" />
        <path d="M139 92 152 76" stroke="#B48A55" strokeWidth="3" strokeLinecap="round" />
        <circle className={styles.lensRim} cx="160" cy="62" r="17" fill="#CFEFF0" fillOpacity=".55" strokeWidth="5" />
        <path d="M150 55q4-7 12-7" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity=".9" />
        <text x="160" y="70" textAnchor="middle" className={styles.lensMark}>?</text>
      </g>
    </svg>
  );
}
