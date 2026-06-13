import { useEffect, useState } from 'react';
import { 
  Activity, 
  Heading1, 
  LayoutTemplate, 
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import type { SEOData } from './content';

function App() {
  const [data, setData] = useState<SEOData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Ensure we are running inside the extension context
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs: chrome.tabs.Tab[]) => {
        const activeTab = tabs[0];
        if (activeTab?.id) {
          chrome.tabs.sendMessage(activeTab.id, { action: 'GET_SEO_DATA' }, (response: any) => {
            if (chrome.runtime.lastError) {
              // Could be that the content script isn't injected (e.g. on chrome:// pages)
              setError('Cannot analyze this page. Try a normal website.');
              setLoading(false);
            } else if (response) {
              setData(response);
              setLoading(false);
            } else {
              setError('No data returned from page.');
              setLoading(false);
            }
          });
        } else {
          setError('No active tab found.');
          setLoading(false);
        }
      });
    } else {
      // Fallback for local development
      setError('Not running in extension context.');
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex h-[500px] w-[400px] flex-col items-center justify-center p-8 text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
        <p className="mt-4 text-sm text-gray-400">Analyzing page...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[500px] w-[400px] flex-col items-center justify-center p-6 text-center text-red-400">
        <AlertCircle className="mb-4 h-12 w-12" />
        <p className="text-sm font-medium">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="flex h-[500px] w-full flex-col overflow-y-auto text-gray-200">
      {/* Header with Glowing Effect */}
      <header className="sticky top-0 z-10 border-b border-dark-border bg-dark-bg/60 p-5 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-xl font-bold tracking-tight text-transparent">
              SEO Optimizer
            </h1>
            <p className="mt-0.5 max-w-[320px] truncate text-xs font-light text-gray-400" title={data.title}>
              {data.title || 'No Title Found'}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-col gap-5 p-5 pb-8">
        
        {/* Core Metadata */}
        <section className="glass-card group flex flex-col rounded-2xl p-5 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wide text-gray-100">
            <div className="rounded-lg bg-emerald-500/20 p-1.5 text-emerald-400 transition-colors group-hover:bg-emerald-500/30">
              <LayoutTemplate className="h-4 w-4" />
            </div>
            Meta Information
          </h2>
          <div className="space-y-4 text-xs font-light">
            <div>
              <span className="mb-1 block font-medium uppercase tracking-wider text-gray-500 text-[10px]">Description</span>
              <p className={`leading-relaxed ${data.description ? 'text-gray-300' : 'text-red-400/80 italic'}`}>
                {data.description || 'Missing meta description'}
              </p>
            </div>
            <div className="h-px w-full bg-gradient-to-r from-transparent via-dark-border to-transparent"></div>
            <div>
              <span className="mb-1 block font-medium uppercase tracking-wider text-gray-500 text-[10px]">Canonical</span>
              <p className={`break-all leading-relaxed ${data.canonical ? 'text-indigo-300' : 'text-yellow-400/80 italic'}`}>
                {data.canonical || 'No canonical tag found'}
              </p>
            </div>
          </div>
        </section>

        {/* Headings */}
        <section className="glass-card group flex flex-col rounded-2xl p-5 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-gray-100">
              <div className="rounded-lg bg-blue-500/20 p-1.5 text-blue-400 transition-colors group-hover:bg-blue-500/30">
                <Heading1 className="h-4 w-4" />
              </div>
              Heading Hierarchy
            </h2>
            <span className={`flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider ${data.h1Count === 1 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]'}`}>
              {data.h1Count} H1 TAG{data.h1Count !== 1 && 'S'}
            </span>
          </div>
          <div className="max-h-48 overflow-y-auto rounded-xl bg-black/40 p-3 text-xs shadow-inner">
            {data.headings.length === 0 ? (
              <p className="p-2 text-center text-gray-500 italic">No headings found.</p>
            ) : (
              <ul className="space-y-1.5">
                {data.headings.map((h, i) => (
                  <li 
                    key={i} 
                    className="flex items-start gap-2 text-gray-300 transition-colors hover:text-white"
                    style={{ paddingLeft: `${(parseInt(h.level[1]) - 1) * 14}px` }}
                  >
                    <span className="mt-0.5 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] font-medium text-indigo-300">
                      {h.level}
                    </span>
                    <span className="leading-relaxed font-light">{h.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Performance Signals */}
        <section className="glass-card group flex flex-col rounded-2xl p-5 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wide text-gray-100">
            <div className="rounded-lg bg-purple-500/20 p-1.5 text-purple-400 transition-colors group-hover:bg-purple-500/30">
              <Activity className="h-4 w-4" />
            </div>
            Performance Signals
          </h2>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="group/stat relative overflow-hidden rounded-xl bg-black/20 p-4 border border-white/5 transition-all hover:bg-black/40">
              <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-indigo-500/10 blur-xl transition-all group-hover/stat:bg-indigo-500/20"></div>
              <span className="relative z-10 block font-medium uppercase tracking-wider text-gray-500 text-[10px]">Total Nodes</span>
              <div className="relative z-10 mt-2 flex items-baseline gap-2">
                <span className={`text-2xl font-bold tracking-tight ${data.nodeCount > 1500 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {data.nodeCount.toLocaleString()}
                </span>
              </div>
              <span className="relative z-10 mt-1 block text-[10px] text-gray-500">Rec: &lt;1,500</span>
            </div>
            <div className="group/stat relative overflow-hidden rounded-xl bg-black/20 p-4 border border-white/5 transition-all hover:bg-black/40">
              <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-pink-500/10 blur-xl transition-all group-hover/stat:bg-pink-500/20"></div>
              <span className="relative z-10 block font-medium uppercase tracking-wider text-gray-500 text-[10px]">Large Images</span>
              <div className="relative z-10 mt-2 flex items-center gap-2">
                <ImageIcon className={`h-5 w-5 ${data.largeImages > 0 ? 'text-yellow-500' : 'text-emerald-500'}`} />
                <span className={`text-2xl font-bold tracking-tight ${data.largeImages > 0 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                  {data.largeImages}
                </span>
              </div>
              <span className="relative z-10 mt-1 block text-[10px] text-gray-500">Without dimensions</span>
            </div>
          </div>
        </section>

        {/* Social Meta */}
        <section className="glass-card group flex flex-col rounded-2xl p-5 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wide text-gray-100">
            <div className="rounded-lg bg-pink-500/20 p-1.5 text-pink-400 transition-colors group-hover:bg-pink-500/30">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            Social Tags
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs font-medium">
            {[
              { label: 'OG Title', valid: !!data.ogTitle },
              { label: 'OG Image', valid: !!data.ogImage },
              { label: 'OG Desc', valid: !!data.ogDescription },
              { label: 'Twitter Card', valid: !!data.twitterCard },
            ].map((tag) => (
              <div key={tag.label} className={`flex items-center gap-2 rounded-xl p-2.5 transition-all ${tag.valid ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.05)]' : 'bg-red-500/10 text-red-400 border border-red-500/20 opacity-80'}`}>
                <div className={`h-1.5 w-1.5 rounded-full ${tag.valid ? 'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.8)]' : 'bg-red-400'}`}></div>
                {tag.label}
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}

export default App;
