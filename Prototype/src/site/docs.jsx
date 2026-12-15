import { createContext, useContext } from 'react';
import { Eye } from 'lucide-react';
import { DOCS } from './data.js';

/* The presentation and report open inside the website, on any page, without leaving it. */
export const DocsCtx = createContext({ openDoc: () => {} });
export const useDocs = () => useContext(DocsCtx);

export function DocButtons({ light }) {
  const { openDoc } = useDocs();
  return (
    <div className={`doc-buttons${light ? ' light' : ''}`} role="group" aria-label="Project documents">
      {DOCS.map((d) => (
        <button key={d.id} type="button" className={`sbtn ${light ? 'sbtn-ghost-light' : 'sbtn-outline'} sbtn-sm`} onClick={() => openDoc(d.id)}>
          <Eye size={16} aria-hidden="true" /> View {d.type === 'pptx' ? 'presentation' : 'report'}
          <span className="doc-ext">.{d.type}</span>
        </button>
      ))}
    </div>
  );
}
