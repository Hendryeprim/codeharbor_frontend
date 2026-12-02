import React, { useState, useMemo, useEffect } from 'react';
import {
  FileSpreadsheet,
  BarChart3,
  BookOpen,
  Table2,
  Database,
  Search,
  Maximize2,
  Minimize2,
  Download,
  FunctionSquare,
  GitBranch,
  Layers,
  PieChart,
  TrendingUp,
} from 'lucide-react';

const KindMeta = {
  excel: {
    label: 'Excel Interactive Viewer',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    icon: FileSpreadsheet,
  },
  csv: {
    label: 'CSV Dataset Explorer',
    badge: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
    icon: Table2,
  },
  powerbi: {
    label: 'Power BI Visual Studio',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    icon: BarChart3,
  },
  dax: {
    label: 'Power BI DAX / Query Studio',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    icon: FunctionSquare,
  },
  ipynb: {
    label: 'Jupyter Notebook Studio',
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    icon: BookOpen,
  },
  python: {
    label: 'Python Analytics & Plots',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    icon: TrendingUp,
  },
};

const renderMiniVisualGlyph = (visualType = '') => {
  const t = visualType.toLowerCase();
  if (t.includes('pie') || t.includes('donut')) {
    return <PieChart className="w-8 h-8 text-amber-400/80" />;
  }
  if (t.includes('line') || t.includes('area')) {
    return <TrendingUp className="w-8 h-8 text-cyan-400/80" />;
  }
  if (t.includes('table') || t.includes('matrix')) {
    return <Table2 className="w-8 h-8 text-emerald-400/80" />;
  }
  return (
    <div className="flex items-end gap-1 h-8">
      <div className="w-2 h-3 rounded-t bg-amber-400/60" />
      <div className="w-2 h-6 rounded-t bg-amber-400/80" />
      <div className="w-2 h-4 rounded-t bg-cyan-400/70" />
      <div className="w-2 h-8 rounded-t bg-emerald-400/80" />
    </div>
  );
};

export const DataAnalystStudioPanel = ({ report }) => {
  const [expanded, setExpanded] = useState(false);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [rowSearch, setRowSearch] = useState('');
  const [activePbiPageIdx, setActivePbiPageIdx] = useState(0);
  const [pbiSectionTab, setPbiSectionTab] = useState('report'); // 'report' | 'model'

  useEffect(() => {
    setActiveSheetIdx(0);
    setRowSearch('');
    setActivePbiPageIdx(0);
    const hasPages = (report?.pages?.length || 0) > 0;
    const hasModel = (report?.tables?.length || 0) > 0;
    setPbiSectionTab(!hasPages && hasModel ? 'model' : 'report');
  }, [report?.filename, report?.kind]);

  if (!report) return null;

  const meta = KindMeta[report.kind] || KindMeta.python;
  const IconComp = meta.icon;

  const sheets = report.sheets || [];
  const currentSheet = sheets[activeSheetIdx] || sheets[0] || null;
  const filteredRows = useMemo(() => {
    if (!currentSheet) return [];
    const q = rowSearch.trim().toLowerCase();
    if (!q) return currentSheet.rows || [];
    return (currentSheet.rows || []).filter((r) =>
      r.some((cell) => String(cell ?? '').toLowerCase().includes(q))
    );
  }, [currentSheet, rowSearch]);

  const pbiPages = report.pages || [];
  const currentPbiPage = pbiPages[activePbiPageIdx] || pbiPages[0] || null;

  return (
    <div
      className={
        expanded
          ? 'fixed inset-3 z-50 rounded-2xl overflow-hidden border border-emerald-500/40 bg-[#080D1A] shadow-2xl flex flex-col'
          : 'border-t border-emerald-500/25 bg-[#080D1A] flex flex-col'
      }
    >
      {/* Header Strip */}
      <div className="px-4 py-2.5 bg-[#0D1528] border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold border ${meta.badge}`}>
            <IconComp className="w-3.5 h-3.5" />
            <span>{meta.label}</span>
          </span>
          <span className="text-xs font-mono font-bold text-white truncate">{report.filename}</span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-200 flex items-center gap-1 transition shrink-0"
        >
          {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          <span>{expanded ? 'Minimize' : 'Expand View'}</span>
        </button>
      </div>

      {/* Main Content Body */}
      <div className={`p-4 overflow-y-auto space-y-4 ${expanded ? 'flex-1' : 'max-h-[500px]'}`}>
        {/* 1. EXCEL / CSV VIEW */}
        {(report.kind === 'excel' || report.kind === 'csv') && (
          <>
            {sheets.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 border border-slate-800 rounded-2xl bg-[#0B1120]">
                No tabular rows found in this file. Check the Terminal Console tab for raw inspection details.
              </div>
            ) : (
              <>
                {sheets.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {sheets.map((s, idx) => (
                      <button
                        key={s.name}
                        type="button"
                        onClick={() => {
                          setActiveSheetIdx(idx);
                          setRowSearch('');
                        }}
                        className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold border transition ${
                          idx === activeSheetIdx
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        {s.name} ({s.totalRows})
                      </button>
                    ))}
                  </div>
                )}

                {currentSheet && (
                  <div className="space-y-4">
                    {/* KPI Summary Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="p-3 rounded-xl bg-[#0F172A] border border-slate-800">
                        <p className="text-[10px] font-mono text-slate-400 uppercase">Total Rows</p>
                        <p className="text-lg font-black text-emerald-400">{currentSheet.totalRows}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#0F172A] border border-slate-800">
                        <p className="text-[10px] font-mono text-slate-400 uppercase">Columns</p>
                        <p className="text-lg font-black text-cyan-400">{currentSheet.totalColumns}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#0F172A] border border-slate-800">
                        <p className="text-[10px] font-mono text-slate-400 uppercase">Missing Cells</p>
                        <p className="text-lg font-black text-amber-400">
                          {(currentSheet.stats || []).reduce((a, b) => a + (b.nulls || 0), 0)}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#0F172A] border border-slate-800">
                        <p className="text-[10px] font-mono text-slate-400 uppercase">Formulas</p>
                        <p className="text-lg font-black text-purple-400">
                          {(currentSheet.formulas || []).length}
                        </p>
                      </div>
                    </div>

                    {/* Filter Input */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="relative flex-1 max-w-xs">
                        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={rowSearch}
                          onChange={(e) => setRowSearch(e.target.value)}
                          placeholder="Filter spreadsheet rows..."
                          className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0F172A] border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        Showing {filteredRows.length} of {currentSheet.totalRows} rows
                      </span>
                    </div>

                    {/* Interactive Spreadsheet Grid */}
                    <div className="rounded-xl border border-slate-800 overflow-auto max-h-72 bg-[#060A14]">
                      <table className="w-full text-left border-collapse text-[11px] font-mono">
                        <thead className="sticky top-0 bg-emerald-950/90 text-emerald-200 border-b border-emerald-500/30">
                          <tr>
                            <th className="px-2.5 py-2 border-r border-slate-800/80 text-slate-400 w-10">#</th>
                            {(currentSheet.headers || []).map((h, i) => (
                              <th key={i} className="px-3 py-2 border-r border-slate-800/80 font-bold whitespace-nowrap">
                                {h || `Col ${i + 1}`}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {filteredRows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-800/40">
                              <td className="px-2.5 py-1.5 border-r border-slate-800/70 text-slate-500 select-none">
                                {rIdx + 1}
                              </td>
                              {(currentSheet.headers || []).map((_, cIdx) => (
                                <td key={cIdx} className="px-3 py-1.5 border-r border-slate-800/70 text-slate-200 whitespace-nowrap">
                                  {row[cIdx] !== undefined && row[cIdx] !== '' ? (
                                    row[cIdx]
                                  ) : (
                                    <span className="text-slate-600 italic">null</span>
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Detected Excel Formulas */}
                    {currentSheet.formulas?.length > 0 && (
                      <div className="p-3 rounded-xl bg-[#0F172A] border border-purple-500/25 space-y-2">
                        <p className="text-[10px] font-mono font-bold uppercase text-purple-300 flex items-center gap-1.5">
                          <FunctionSquare className="w-3.5 h-3.5" />
                          <span>Detected Excel Formulas</span>
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {currentSheet.formulas.map((f, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 rounded-lg bg-[#070B14] border border-slate-800 text-[11px] font-mono text-emerald-300"
                            >
                              <span className="text-purple-400 font-bold">{f.cell}:</span> {f.formula}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Column Stats Cards */}
                    {currentSheet.stats?.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {currentSheet.stats.map((st, idx) => (
                          <div key={idx} className="p-3 rounded-xl bg-[#0F172A] border border-slate-800 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-white truncate">{st.column}</span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase ${
                                  st.kind === 'numeric'
                                    ? 'bg-cyan-500/15 text-cyan-300'
                                    : 'bg-slate-700/60 text-slate-300'
                                }`}
                              >
                                {st.kind}
                              </span>
                            </div>
                            {st.kind === 'numeric' ? (
                              <div className="text-[10px] font-mono text-slate-300 grid grid-cols-2 gap-x-2 gap-y-0.5">
                                <span>Min: <b className="text-emerald-300">{st.min}</b></span>
                                <span>Max: <b className="text-emerald-300">{st.max}</b></span>
                                <span>Avg: <b className="text-cyan-300">{st.avg}</b></span>
                                <span>Sum: <b className="text-amber-300">{st.sum}</b></span>
                              </div>
                            ) : (
                              <div className="text-[10px] font-mono text-slate-400">
                                Unique: <b className="text-white">{st.unique}</b> | Missing: <b className="text-amber-300">{st.nulls}</b>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* 2. POWER BI / DAX VIEW */}
        {(report.kind === 'powerbi' || report.kind === 'dax') && (
          <div className="space-y-4">
            {report.stdout?.trim() && (
              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs font-mono text-emerald-300 whitespace-pre-wrap">
                {report.stdout.trim()}
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-[#0F172A] border border-amber-500/20">
                <p className="text-[10px] font-mono text-slate-400 uppercase">Report Pages</p>
                <p className="text-lg font-black text-amber-400">{pbiPages.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#0F172A] border border-amber-500/20">
                <p className="text-[10px] font-mono text-slate-400 uppercase">Visuals</p>
                <p className="text-lg font-black text-cyan-400">
                  {pbiPages.reduce((sum, p) => sum + (p.visuals?.length || 0), 0)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#0F172A] border border-amber-500/20">
                <p className="text-[10px] font-mono text-slate-400 uppercase">Model Tables</p>
                <p className="text-lg font-black text-emerald-400">{(report.tables || []).length}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#0F172A] border border-amber-500/20">
                <p className="text-[10px] font-mono text-slate-400 uppercase">DAX Measures</p>
                <p className="text-lg font-black text-purple-400">
                  {(report.tables || []).reduce((sum, t) => sum + (t.measures?.length || 0), 0) +
                    (report.daxDefinitions?.length || 0)}
                </p>
              </div>
            </div>

            {report.kind === 'powerbi' && (
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                <button
                  type="button"
                  onClick={() => setPbiSectionTab('report')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition ${
                    pbiSectionTab === 'report'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Report Canvas ({pbiPages.length} pages)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPbiSectionTab('model')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition ${
                    pbiSectionTab === 'model'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Data Model &amp; DAX</span>
                </button>
              </div>
            )}

            {report.kind === 'powerbi' && pbiSectionTab === 'report' && (
              <div className="space-y-3">
                {pbiPages.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {pbiPages.map((pg, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActivePbiPageIdx(idx)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold border transition ${
                            idx === activePbiPageIdx
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                          }`}
                        >
                          {pg.name}
                        </button>
                      ))}
                    </div>

                    {currentPbiPage && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {(currentPbiPage.visuals || []).map((v, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-xl bg-[#0F172A] border border-amber-500/25 flex flex-col justify-between gap-2.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-white truncate">{v.title}</p>
                                <p className="text-[10px] font-mono text-amber-300 uppercase">{v.visualType}</p>
                              </div>
                              {renderMiniVisualGlyph(v.visualType)}
                            </div>
                            {v.fields?.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {v.fields.map((fld, fIdx) => (
                                  <span
                                    key={fIdx}
                                    className="px-1.5 py-0.5 rounded bg-slate-800 text-[9px] font-mono text-cyan-300"
                                  >
                                    {fld}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="p-5 rounded-xl bg-[#0F172A] border border-slate-800 text-xs text-slate-300">
                    Power BI package parsed ({report.entriesCount || 0} internal entries). Switch to <b>Data Model &amp; DAX</b> or Terminal Console for package structure.
                  </div>
                )}
              </div>
            )}

            {(report.kind === 'dax' || pbiSectionTab === 'model') && (
              <div className="space-y-3">
                {(report.tables || []).map((t, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-[#0F172A] border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Table2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>{t.name}</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {t.columns?.length || 0} cols • {t.measures?.length || 0} measures
                      </span>
                    </div>
                    {t.columns?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {t.columns.map((c, ci) => (
                          <span key={ci} className="px-2 py-0.5 rounded bg-slate-800/90 text-[10px] font-mono text-slate-300">
                            {c}
                          </span>
                        ))}
                      </div>
                    )}
                    {t.measures?.length > 0 && (
                      <div className="space-y-1 pt-1">
                        {t.measures.map((m, mi) => (
                          <div key={mi} className="px-2.5 py-1.5 rounded-lg bg-[#070B14] border border-purple-500/25 text-[11px] font-mono">
                            <span className="text-amber-300 font-bold">{m.name}</span>
                            {m.expression && <span className="text-slate-300"> = {String(m.expression)}</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {(report.daxDefinitions || []).map((d, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#0F172A] border border-amber-500/25 text-xs font-mono">
                    <p className="text-amber-300 font-bold">{d.name}</p>
                    <pre className="text-emerald-300 whitespace-pre-wrap mt-1 text-[11px]">{d.expression}</pre>
                  </div>
                ))}

                {report.relationships?.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-[#0F172A] border border-cyan-500/25 space-y-2">
                    <p className="text-[10px] font-mono font-bold uppercase text-cyan-300 flex items-center gap-1.5">
                      <GitBranch className="w-3.5 h-3.5" />
                      <span>Model Relationships</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {report.relationships.map((r, ri) => (
                        <span key={ri} className="px-2.5 py-1 rounded-lg bg-[#070B14] border border-slate-800 text-[11px] font-mono text-slate-200">
                          {r.from} → {r.to}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 3. PYTHON & JUPYTER NOTEBOOK VIEW */}
        {(report.kind === 'ipynb' || report.kind === 'python') && (
          <div className="space-y-4">
            {/* Rendered Matplotlib / Seaborn Chart Gallery */}
            {report.charts?.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-mono font-bold uppercase text-cyan-300">
                  Generated Charts &amp; Visualizations ({report.charts.length})
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {report.charts.map((ch, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-800 bg-white overflow-hidden flex flex-col">
                      <div className="px-3 py-1.5 bg-[#0F172A] border-b border-slate-800 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold text-white truncate">{ch.title}</span>
                        <a
                          href={ch.dataUri}
                          download={`${(ch.title || `chart-${idx + 1}`).replace(/[^a-z0-9_-]/gi, '_')}.png`}
                          className="text-[10px] font-mono text-cyan-300 hover:text-cyan-200 flex items-center gap-1 shrink-0"
                        >
                          <Download className="w-3 h-3" />
                          <span>PNG</span>
                        </a>
                      </div>
                      <img src={ch.dataUri} alt={ch.title} className="w-full h-auto object-contain max-h-72 mx-auto" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Jupyter Cells View */}
            {report.cells?.length > 0 && (
              <div className="space-y-2.5">
                {report.cells.map((c, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-[#0B1120] overflow-hidden">
                    <div className="px-3 py-1.5 bg-[#0F172A] border-b border-slate-800 flex items-center justify-between text-[10px] font-mono">
                      <span className={c.type === 'markdown' ? 'text-amber-300 font-bold' : 'text-cyan-300 font-bold'}>
                        {c.type === 'markdown' ? `Markdown [${c.cellNum}]` : `In [${c.cellNum}]`}
                      </span>
                    </div>
                    <pre className="p-3 text-[11px] font-mono text-slate-200 whitespace-pre-wrap overflow-x-auto">
                      {c.source}
                    </pre>
                    {(c.stdout || c.stderr) && (
                      <div className="px-3 py-2 border-t border-slate-800 bg-[#050811]">
                        {c.stdout && <pre className="text-[11px] font-mono text-emerald-400 whitespace-pre-wrap">{c.stdout}</pre>}
                        {c.stderr && <pre className="text-[11px] font-mono text-rose-400 whitespace-pre-wrap">{c.stderr}</pre>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Python Script Stdout if no charts/cells */}
            {report.kind === 'python' && !report.cells?.length && (
              <div className="p-3.5 rounded-xl bg-[#0B1120] border border-slate-800">
                <p className="text-[10px] font-mono text-slate-400 uppercase mb-1.5">Analytics Output</p>
                <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap">
                  {report.stdout?.trim() || 'Execution finished cleanly.'}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
