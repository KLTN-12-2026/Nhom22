import { skinMotif } from '@/lib/skins.mjs';

export function SkinMotif({ slug, className }) {
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: skinMotif(slug) }} />;
}
