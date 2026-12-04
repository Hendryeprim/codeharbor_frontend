/**
 * Pick the best runnable entry file from a project's file list.
 * Supports nested folders (e.g. backend/app/main.py, frontend/app.py) and skips empty/__init__.py files.
 */
export const pickPreferredEntryFile = (filesList = []) => {
  if (!Array.isArray(filesList) || filesList.length === 0) return null;

  const preferredNames = [
    'app.py',
    'streamlit_app.py',
    'main.py',
    'run.py',
    'generate_pbip.py',
    'server.py',
    'analysis.py',
    'eda.py',
    'dashboard.py',
    'index.py',
    'solution.py',
    'main.ipynb',
    'analysis.ipynb',
    'Main.java',
    'main.sql',
    'queries.sql',
    'query.sql',
  ];

  const getPath = (f) => String(f?.path || f?.filename || '').replace(/\\/g, '/').trim();
  const getBase = (p) => (p.includes('/') ? p.slice(p.lastIndexOf('/') + 1) : p).toLowerCase();
  const hasContent = (f) => Boolean(f?.isBinary || String(f?.content ?? '').trim().length > 0);
  const isInitPy = (p) => ['__init__.py', 'conftest.py', 'setup.py'].includes(getBase(p));
  const isConfigFile = (p) => /\.config\.(?:js|ts|mjs|cjs)$/i.test(p);

  // 1. If project has Java files with `public static void main(...)`, prefer that runnable entry
  const javaMainFile = filesList.find((f) => {
    const p = getPath(f).toLowerCase();
    return p.endsWith('.java') && /\bpublic\s+static\s+void\s+main\s*\(/.test(String(f?.content ?? ''));
  });
  if (javaMainFile && !filesList.some((f) => getBase(getPath(f)) === 'app.py' || getBase(getPath(f)) === 'main.py')) {
    return javaMainFile;
  }

  // 2. Exact root match (non-empty first)
  for (const name of preferredNames) {
    const lower = name.toLowerCase();
    const exactNonEmpty = filesList.find((f) => getPath(f).toLowerCase() === lower && hasContent(f));
    if (exactNonEmpty) return exactNonEmpty;
  }

  // 3. Nested basename match (prefer non-empty & shallower depth)
  for (const name of preferredNames) {
    const lower = name.toLowerCase();
    const nestedMatches = filesList
      .filter((f) => getBase(getPath(f)) === lower && hasContent(f))
      .sort((a, b) => getPath(a).split('/').length - getPath(b).split('/').length);
    if (nestedMatches.length > 0) return nestedMatches[0];
  }

  // 3. First non-empty code/notebook/test script excluding __init__.py and *.config.* files
  const codeScriptExt = /\.(py|ipynb|java|sql|pls|plsql|js|ts|jsx|tsx)$/i;
  const specOrTestMatch = filesList.find((f) => {
    const p = getPath(f);
    return (
      /(?:\.(?:spec|test|cy)\.(?:js|ts|mjs|cjs|jsx|tsx)|(?:^|\/)test_[^/]+\.py$|_test\.py$|(?:Test|Tests|Spec)\.java)$/i.test(p) &&
      !isConfigFile(p) &&
      hasContent(f)
    );
  });
  if (specOrTestMatch && !filesList.some((f) => ['app.py', 'main.py'].includes(getBase(getPath(f))))) {
    return specOrTestMatch;
  }
  const nonEmptyCodeScript = filesList.find((f) => {
    const p = getPath(f);
    return codeScriptExt.test(p) && !isInitPy(p) && !isConfigFile(p) && hasContent(f);
  });
  if (nonEmptyCodeScript) return nonEmptyCodeScript;

  // 4. First non-empty runnable code/data file excluding __init__.py
  const runnableExt = /\.(py|ipynb|java|sql|pls|plsql|js|ts|jsx|tsx|xlsx|xlsm|xls|csv|pbix|pbit|pbip|bim|tmdl|dax|pq)$/i;
  const nonEmptyRunnable = filesList.find((f) => {
    const p = getPath(f);
    return runnableExt.test(p) && !isInitPy(p) && hasContent(f);
  });
  if (nonEmptyRunnable) return nonEmptyRunnable;

  // 4. Fallback to any runnable file excluding __init__.py
  const anyRunnable = filesList.find((f) => {
    const p = getPath(f);
    return runnableExt.test(p) && !isInitPy(p);
  });
  return anyRunnable || filesList[0];
};

/**
 * Automatically detect programming language metadata from a filename or fallback skill.
 */
export const detectLanguageInfo = (filename = '', fallbackSkill = 'python') => {
  const lower = String(filename || '').toLowerCase().trim();
  const ext = lower.includes('.') ? lower.slice(lower.lastIndexOf('.')) : '';

  const map = {
    '.py': { id: 'python', label: 'Python', runPrefix: 'python', badgeClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30' },
    '.ipynb': { id: 'ipynb', label: 'Jupyter Notebook', runPrefix: 'jupyter', badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30' },
    '.xlsx': { id: 'excel', label: 'Excel', runPrefix: 'excel', badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    '.xlsm': { id: 'excel', label: 'Excel Macro', runPrefix: 'excel', badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    '.xls': { id: 'excel', label: 'Excel', runPrefix: 'excel', badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    '.xlsb': { id: 'excel', label: 'Excel Binary', runPrefix: 'excel', badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    '.csv': { id: 'csv', label: 'CSV Dataset', runPrefix: 'csv', badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/30' },
    '.pbix': { id: 'powerbi', label: 'Power BI', runPrefix: 'powerbi', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    '.pbit': { id: 'powerbi', label: 'Power BI Template', runPrefix: 'powerbi', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    '.dax': { id: 'dax', label: 'Power BI DAX', runPrefix: 'powerbi', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    '.pq': { id: 'dax', label: 'Power Query (M)', runPrefix: 'powerbi', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    '.js': { id: 'javascript', label: 'JavaScript', runPrefix: 'node', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    '.mjs': { id: 'javascript', label: 'JavaScript', runPrefix: 'node', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    '.cjs': { id: 'javascript', label: 'JavaScript', runPrefix: 'node', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    '.jsx': { id: 'javascript', label: 'React JSX', runPrefix: 'node', badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' },
    '.ts': { id: 'typescript', label: 'TypeScript', runPrefix: 'node', badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
    '.tsx': { id: 'typescript', label: 'React TSX', runPrefix: 'node', badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
    '.java': { id: 'java', label: 'Java', runPrefix: 'java', badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30' },
    '.sql': { id: 'sql', label: 'SQL', runPrefix: 'sql', badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' },
    '.pls': { id: 'plsql', label: 'PL/SQL', runPrefix: 'plsql', badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
    '.plsql': { id: 'plsql', label: 'PL/SQL', runPrefix: 'plsql', badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
    '.html': { id: 'html', label: 'HTML', runPrefix: '', badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
    '.css': { id: 'css', label: 'CSS', runPrefix: '', badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
    '.json': { id: 'json', label: 'JSON', runPrefix: '', badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    '.md': { id: 'markdown', label: 'Markdown', runPrefix: '', badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30' },
    '.txt': { id: 'text', label: 'Text', runPrefix: '', badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30' },
    '.yml': { id: 'yaml', label: 'YAML', runPrefix: '', badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
    '.yaml': { id: 'yaml', label: 'YAML', runPrefix: '', badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
  };

  const fb = String(fallbackSkill || 'python').toLowerCase();

  if (ext && map[ext]) {
    if (ext === '.py' && fb.includes('gen')) {
      return { ...map['.py'], label: 'Python (Gen AI)', badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30' };
    }
    if (ext === '.sql' && (fb.includes('plsql') || fb.includes('pl/sql') || fb.includes('pl-sql'))) {
      return map['.pls'];
    }
    return map[ext];
  }

  if (fb.includes('java')) return map['.java'];
  if (fb.includes('plsql') || fb.includes('pl/sql') || fb.includes('pl-sql')) return map['.pls'];
  if (fb.includes('sql')) return map['.sql'];
  if (fb.includes('js') || fb.includes('node')) return map['.js'];
  if (fb.includes('gen')) {
    return { ...map['.py'], label: 'Python (Gen AI)', badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30' };
  }
  return map['.py'];
};

/**
 * Resolve a terminal command:
 * - clear/cls -> clear output
 * - filename or "python file.py" matching workspace file -> run file
 * - pip / git / cd / pwd / python -m / shell commands -> execute in real workspace shell
 */
export const resolveTerminalCommand = (rawInput, files = []) => {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return { type: 'empty' };

  const lower = trimmed.toLowerCase();
  if (lower === 'clear' || lower === 'cls') return { type: 'clear' };

  // Shell built-ins, pip, git, flags, or redirections go straight to real workspace shell
  const shellPrefixes = [
    'pip ', 'pip3 ', 'git ', 'cd ', 'cd', 'pwd', 'ls', 'dir', 'mkdir ', 'rmdir ',
    'touch ', 'cat ', 'type ', 'echo ', 'rm ', 'del ', 'cp ', 'mv ', 'which ', 'where ',
  ];
  if (
    lower === 'pip' ||
    lower === 'pip3' ||
    lower === 'git' ||
    shellPrefixes.some((p) => lower === p.trim() || lower.startsWith(p)) ||
    /[>|&]/.test(trimmed) ||
    /\s-[a-zA-Z]/.test(trimmed)
  ) {
    return { type: 'shell', command: trimmed };
  }

  // Strip known runner prefixes: python, python3, node, java, sql, excel, csv, powerbi, jupyter, run
  const parts = trimmed.split(/\s+/);
  const runners = new Set([
    'python', 'python3', 'py', 'node', 'java', 'javac',
    'sql', 'plsql', 'sqlite3', 'excel', 'csv', 'powerbi', 'pbi', 'jupyter', 'notebook', 'run',
  ]);
  let candidate = trimmed;
  if (parts.length >= 2 && runners.has(parts[0].toLowerCase())) {
    candidate = parts.slice(1).join(' ').replace(/^["']|["']$/g, '');
  } else {
    candidate = candidate.replace(/^["']|["']$/g, '');
  }

  const normCandidate = candidate.replace(/\\/g, '/').replace(/^\.\//, '');
  const exactMatch = files.find(
    (f) => (f.path || f.filename || '').replace(/\\/g, '/') === normCandidate
  );
  if (exactMatch) {
    return { type: 'run', file: exactMatch, command: trimmed };
  }

  const baseMatch = files.find((f) => {
    const p = (f.path || f.filename || '').replace(/\\/g, '/');
    const base = p.split('/').pop();
    return p.toLowerCase() === normCandidate.toLowerCase() || base.toLowerCase() === normCandidate.toLowerCase();
  });

  if (baseMatch) {
    return { type: 'run', file: baseMatch, command: trimmed };
  }

  // Fallback to real workspace shell so commands like "python --version" or newly created files work
  return { type: 'shell', command: trimmed };
};
