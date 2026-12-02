import React, { useState, useEffect, useMemo } from 'react';
import { adminWorkspaceAPI } from '../../services/api';
import { ProjectFolderTree } from '../common/ProjectFolderTree';
import { InteractiveTerminal } from '../common/InteractiveTerminal';
import { detectLanguageInfo } from '../../utils/languageDetect';
import { useInteractiveTerminal } from '../../hooks/useInteractiveTerminal';
import {
  Play,
  X,
  FileCode2,
  FolderGit2,
  Loader2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

const pickPreferredAdminFile = (filesList = []) => {
  if (!filesList || filesList.length === 0) return null;
  const preferred = [
    'main.py',
    'app.py',
    'generate_pbip.py',
    'analysis.py',
    'eda.py',
    'index.py',
    'solution.py',
    'main.ipynb',
    'Main.java',
    'main.sql',
    'queries.sql',
  ];
  for (const name of preferred) {
    const match = filesList.find((f) => (f.path || f.filename || '').toLowerCase() === name.toLowerCase());
    if (match) return match;
  }
  return (
    filesList.find((f) =>
      /\.(py|ipynb|java|sql|pls|plsql|js|xlsx|xlsm|xls|csv|pbix|pbit|pbip|bim|tmdl|dax|pq)$/i.test(
        f.path || f.filename || ''
      )
    ) || filesList[0]
  );
};

export const AdminWorkspaceRunnerModal = ({
  isOpen,
  onClose,
  title = 'Admin Interactive Project Workspace',
  githubRepoUrl = '',
  githubBranch = 'main',
  initialCode = '',
  skillSlug = 'python',
  taskId = null,
  submissionId = null,
}) => {
  const workspaceKey = useMemo(() => {
    if (submissionId) return `sub_${submissionId}`;
    if (taskId) return `task_${taskId}`;
    return 'draft_admin_test';
  }, [submissionId, taskId]);

  const [repoFiles, setRepoFiles] = useState([]);
  const [activeFile, setActiveFile] = useState('');
  const [code, setCode] = useState('');
  const [repoTitle, setRepoTitle] = useState('Project Folder');
  const [resolvedSkillSlug, setResolvedSkillSlug] = useState(skillSlug || 'python');
  const [loadingRepo, setLoadingRepo] = useState(false);
  const [repoError, setRepoError] = useState('');
  const [downloadingZip, setDownloadingZip] = useState(false);

  const {
    running,
    terminalSessionId,
    executionResult,
    setExecutionResult,
    envStatus,
    envLoading,
    creatingVenv,
    cwd,
    livePreviewUrl,
    visualReport,
    refreshEnv,
    createVenv,
    runSession,
    sendInput,
    stopProcess,
    stopPreview,
    clearOutput,
  } = useInteractiveTerminal({
    taskId: workspaceKey,
    apiClient: adminWorkspaceAPI,
    onRequirementsUpdated: (newReq) => {
      setRepoFiles((prev) => {
        const exists = prev.some((f) => (f.path || f.filename) === 'requirements.txt');
        if (exists) {
          return prev.map((f) =>
            (f.path || f.filename) === 'requirements.txt' ? { ...f, content: newReq } : f
          );
        }
        return [...prev, { path: 'requirements.txt', filename: 'requirements.txt', content: newReq }];
      });
      if (activeFile === 'requirements.txt') setCode(newReq);
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    clearOutput();

    const loadFiles = async () => {
      try {
        setLoadingRepo(true);
        setRepoError('');
        const res = await adminWorkspaceAPI.getRepoFiles({
          githubRepoUrl: githubRepoUrl?.trim() || undefined,
          githubBranch: githubBranch || 'main',
          initialCode,
          skillSlug,
          taskId,
          submissionId,
        });
        if (!active) return;

        if (res.skillSlug) setResolvedSkillSlug(res.skillSlug);
        if (res.repo?.repo) setRepoTitle(res.repo.repo);

        if (res.success && Array.isArray(res.files) && res.files.length > 0) {
          setRepoFiles(res.files);
          const first = pickPreferredAdminFile(res.files);
          if (first) {
            const fp = first.path || first.filename;
            setActiveFile(fp);
            setCode(first.content ?? '');
          }
          refreshEnv(res.files);
        } else {
          setRepoFiles([]);
          setActiveFile('');
          setCode(initialCode || '');
        }
      } catch (err) {
        if (!active) return;
        setRepoError(err.message || 'Failed to load repository files.');
        setRepoFiles([]);
      } finally {
        if (active) setLoadingRepo(false);
      }
    };

    loadFiles();
    return () => {
      active = false;
    };
  }, [isOpen, githubRepoUrl, githubBranch, initialCode, skillSlug, taskId, submissionId]);

  if (!isOpen) return null;

  const handleSelectFile = (filePath) => {
    const found = repoFiles.find((f) => (f.path || f.filename) === filePath);
    if (!found) return;
    setActiveFile(filePath);
    setCode(found.content ?? '');
  };

  const handleCodeChange = (newVal) => {
    setCode(newVal);
    setRepoFiles((prev) =>
      prev.map((f) => ((f.path || f.filename) === activeFile ? { ...f, content: newVal } : f))
    );
  };

  const handleRunFileTarget = async (targetFilePath = activeFile, commandLabel = '') => {
    const fileObj = repoFiles.find((f) => (f.path || f.filename) === targetFilePath);
    const codeToRun = fileObj ? (fileObj.content ?? '') : code;
    const entryName = targetFilePath || activeFile || 'main.py';

    if (fileObj && targetFilePath !== activeFile) {
      setActiveFile(targetFilePath);
      setCode(codeToRun);
    }

    if ((!codeToRun || !codeToRun.trim()) && !fileObj?.isBinary) {
      setExecutionResult({
        stdout: '',
        stderr: 'No file content found to execute. Select a file or type a command in Terminal below.',
        executionTimeMs: 0,
        exitCode: 1,
        success: false,
        command: commandLabel || entryName,
      });
      return;
    }

    await runSession({
      files: repoFiles,
      code: codeToRun,
      entryFile: entryName,
      skillSlug: resolvedSkillSlug,
      commandLabel,
    });
  };

  const handleRunCommand = (rawCommand) =>
    runSession({
      files: repoFiles,
      code,
      entryFile: activeFile || 'main.py',
      rawCommand,
      skillSlug: resolvedSkillSlug,
      commandLabel: rawCommand,
    });

  const handleDownloadZip = async () => {
    try {
      setDownloadingZip(true);
      const safeName = `${(title || repoTitle || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.zip`;
      const payload = repoFiles.map((f) => ({
        filename: f.path || f.filename,
        content: f.content ?? '',
        ...(f.isBinary ? { isBinary: true, contentBase64: f.contentBase64 } : {}),
      }));
      await adminWorkspaceAPI.downloadWorkspaceZip(payload, safeName);
    } catch (err) {
      setRepoError(err.message || 'Failed to download ZIP.');
    } finally {
      setDownloadingZip(false);
    }
  };

  const activeFileObj = repoFiles.find((f) => (f.path || f.filename) === activeFile);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-hidden">
      <div className="w-full max-w-6xl bg-[#0B1020] border border-cyan-500/40 rounded-3xl shadow-2xl flex flex-col max-h-[94vh] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#0F172A] border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base font-black text-white flex items-center gap-2 truncate">
              <FolderGit2 className="w-5 h-5 text-[#00FFC6] shrink-0" />
              <span className="truncate">Interactive Runner: {title}</span>
            </h3>
            {githubRepoUrl && (
              <a
                href={githubRepoUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-mono text-cyan-400 hover:underline inline-flex items-center gap-1 mt-0.5 truncate"
              >
                <span className="truncate">{githubRepoUrl}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              stopPreview();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workspace Body (Mirrors Employee Coding Workspace!) */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {repoError && (
            <div className="p-3 bg-rose-950/40 border border-rose-600/60 rounded-2xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{repoError}</span>
            </div>
          )}

          {loadingRepo ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-xs font-mono text-cyan-300">
              <Loader2 className="w-8 h-8 animate-spin text-[#00FFC6]" />
              <span>Fetching repository files &amp; preparing interactive workspace...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: File Tree Explorer */}
              <div className="lg:col-span-4 space-y-3">
                <ProjectFolderTree
                  files={repoFiles}
                  activeFile={activeFile}
                  onSelectFile={handleSelectFile}
                  onDownloadZip={handleDownloadZip}
                  downloadingZip={downloadingZip}
                  loadingRepo={loadingRepo}
                  repoError={repoError}
                  title={repoTitle}
                />
              </div>

              {/* Right: Code Viewer + Run + Full Interactive Terminal */}
              <div className="lg:col-span-8 space-y-4">
                {/* Editor & Run Bar */}
                <div className="p-4 rounded-3xl bg-[#0F172A] border border-[#334155]/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCode2 className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span className="text-xs font-mono font-bold text-white truncate">
                        {activeFile || 'No file selected'}
                      </span>
                      {activeFile && (
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border shrink-0 ${
                            detectLanguageInfo(activeFile, resolvedSkillSlug).badgeClass
                          }`}
                        >
                          {detectLanguageInfo(activeFile, resolvedSkillSlug).label}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRunFileTarget(activeFile)}
                      disabled={running}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-xs flex items-center gap-1.5 shadow-neon-glow hover:brightness-110 transition disabled:opacity-50"
                    >
                      <Play className={`w-3.5 h-3.5 ${running ? 'animate-spin' : ''}`} />
                      <span>{running ? 'Running...' : `Run (${activeFile || 'Project'})`}</span>
                    </button>
                  </div>

                  {activeFileObj?.isBinary ? (
                    <div className="p-5 rounded-2xl bg-[#070A12] border border-emerald-500/30 flex flex-col items-center justify-center text-center gap-2">
                      <FileCode2 className="w-8 h-8 text-emerald-400" />
                      <p className="text-xs font-bold text-white">{activeFile}</p>
                      <p className="text-[11px] font-mono text-cyan-400">
                        Click &quot;Run ({activeFile})&quot; above to inspect sheets, columns, visuals &amp; DAX measures below.
                      </p>
                    </div>
                  ) : (
                    <textarea
                      value={code}
                      onChange={(e) => handleCodeChange(e.target.value)}
                      spellCheck="false"
                      rows={9}
                      placeholder="Select any file from the left tree or test edits here..."
                      className="w-full p-3.5 rounded-2xl bg-[#070A12] border border-slate-800 text-emerald-400 font-mono text-xs focus:outline-none focus:border-cyan-500 leading-relaxed resize-y"
                    />
                  )}
                </div>

                {/* Full Interactive Terminal (pip install, venv, Live Streamlit UI, Data Analyst Visual Studio, SQL, stdin) */}
                <InteractiveTerminal
                  files={repoFiles}
                  activeFile={activeFile}
                  skillSlug={resolvedSkillSlug}
                  running={running}
                  interactiveActive={Boolean(terminalSessionId)}
                  executionResult={executionResult}
                  envStatus={envStatus}
                  envLoading={envLoading}
                  creatingVenv={creatingVenv}
                  cwd={cwd}
                  livePreviewUrl={livePreviewUrl}
                  visualReport={visualReport}
                  onRunFile={(targetPath, cmd) => handleRunFileTarget(targetPath, cmd)}
                  onRunCommand={handleRunCommand}
                  onSendInput={sendInput}
                  onStopProcess={stopProcess}
                  onStopPreview={stopPreview}
                  onClearOutput={clearOutput}
                  onRefreshEnv={() => refreshEnv(repoFiles)}
                  onCreateVenv={() => createVenv(repoFiles)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
