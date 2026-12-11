import Image from 'next/image';
import styles from './LearningArtwork.module.css';

const MUC_MARK = '/shared/assets/mascot-mark.svg';

export function MucStudyArt() {
  return <Image className={styles.study} src={MUC_MARK} width={160} height={160} alt="" />;
}

export function MucStampArt() {
  return (
    <div className={styles.stampScene} aria-hidden="true">
      <Image className={styles.stampMuc} src={MUC_MARK} width={160} height={160} alt="" />
      <div className={styles.resultSheet}>
        <span className={styles.imprint} />
      </div>
      <span className={styles.rubberStamp} />
    </div>
  );
}

export function OpenNotebookArt() {
  return (
    <div className={styles.notebook} aria-hidden="true">
      <span className={styles.notebookPage} />
      <span className={`${styles.notebookPage} ${styles.bookmarked}`} />
    </div>
  );
}
