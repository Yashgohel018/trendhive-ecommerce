// src/hooks/usePageMeta.js
// Lightweight SEO hook — sets document.title and meta description per route.
// No external dependency needed; runs imperatively via useEffect.
import { useEffect } from 'react';

const BASE = 'TrendHive';

/**
 * @param {string} title   – Page-specific title (e.g. "Men's Clothing")
 * @param {string} [desc]  – Optional meta description override
 */
const usePageMeta = (title, desc) => {
  useEffect(() => {
    // Title
    const fullTitle = title ? `${title} — ${BASE}` : `${BASE} — Fashion That Moves With You`;
    document.title = fullTitle;

    // Meta description
    if (desc) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = desc;
    }

    // OG title
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = fullTitle;

    // Cleanup: restore base title when component unmounts
    return () => {
      document.title = `${BASE} — Fashion That Moves With You`;
    };
  }, [title, desc]);
};

export default usePageMeta;
