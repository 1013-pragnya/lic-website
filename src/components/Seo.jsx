import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useConfig } from '../config/AppContext';
import { headTags, seoFor, structuredData } from '../config/seo';

// Keeps the page title and search details in step with the page being viewed.
// Everything it manages is marked data-seo, as are the tags written at build time.
export default function Seo() {
  const { pathname } = useLocation();
  const { agentConfig } = useConfig();

  useEffect(() => {
    const seo = seoFor(pathname, agentConfig);
    document.title = seo.title;
    document.head.querySelectorAll('[data-seo]').forEach(tag => tag.remove());
    const add = (name, attributes, text) => {
      const tag = document.createElement(name);
      Object.entries(attributes).forEach(([key, value]) => tag.setAttribute(key, value));
      tag.setAttribute('data-seo', '');
      if (text) tag.textContent = text;
      document.head.append(tag);
    };
    headTags(seo).forEach(([name, attributes]) => add(name, attributes));
    if (seo.graph) add('script', { type: 'application/ld+json' }, structuredData(seo));
  }, [pathname, agentConfig]);

  return null;
}
