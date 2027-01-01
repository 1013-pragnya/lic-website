// Turns the site's own pages into plain HTML. Used only by tools/prerender.mjs during the build.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { AppContext, fetchContent } from './config/AppContext';
import { aiSummary, headTags, publicPaths, seoFor, structuredData } from './config/seo';
import { supabase } from './lib/supabaseClient';

export const loadContent = () => {
  if (!supabase) throw new Error('VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are needed to build the pages.');
  return fetchContent(supabase);
};

export { aiSummary, headTags, publicPaths, seoFor, structuredData };

export const renderPage = (path, agentConfig) => renderToString(
  <AppContext.Provider value={{ agentConfig, quotes: [], contacts: [], loading: false }}>
    <StaticRouter location={path}>
      <App />
    </StaticRouter>
  </AppContext.Provider>
);
