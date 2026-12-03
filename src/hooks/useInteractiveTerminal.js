import { useState, useCallback, useRef, useEffect } from 'react';
import { employeeCurriculumAPI, getFullPreviewUrl } from '../services/api';
import { detectLanguageInfo } from '../utils/languageDetect';

const computeQuickSig = (f) => {
  const data = f.isBinary && typeof f.contentBase64 === 'string' ? f.contentBase64 : String(f.content ?? '');
  return `${f.isBinary ? 'b' : 't'}:${data.length}:${data.slice(0, 48)}:${data.slice(-48)}`;
};

export const useInteractiveTerminal = ({ taskId, onRequirementsUpdated, apiClient = employeeCurriculumAPI } = {}) => {
  const [running, setRunning] = useState(false);
  const [terminalSessionId, setTerminalSessionId] = useState(null);
  const [executionResult, setExecutionResult] = useState(null);
  const [envStatus, setEnvStatus] = useState(null);
  const [envLoading, setEnvLoading] = useState(false);
  const [creatingVenv, setCreatingVenv] = useState(false);
  const [cwd, setCwd] = useState('');
  const [livePreviewUrl, setLivePreviewUrl] = useState('');
  const [visualReport, setVisualReport] = useState(null);
  const syncedSignaturesRef = useRef(new Map());

  useEffect(() => {
    syncedSignaturesRef.current.clear();
  }, [taskId]);

  const buildDeltaPayload = useCallback((files = []) => {
    const nextSignatures = new Map(syncedSignaturesRef.current);
    const changed = [];
    for (const f of files) {
      const filename = f.path || f.filename;
      if (!filename) continue;
      const sig = computeQuickSig(f);
      if (syncedSignaturesRef.current.get(filename) !== sig) {
        changed.push({
          filename,
          content: f.content ?? '',
          ...(f.isBinary ? { isBinary: true, contentBase64: f.contentBase64 } : {}),
        });
        nextSignatures.set(filename, sig);
      }
    }
    return {
      changed,
      commit: () => {
        syncedSignaturesRef.current = nextSignatures;
      },
    };
  }, []);

  const refreshEnv = useCallback(
    async (files = []) => {
      if (!taskId) return;
      try {
        setEnvLoading(true);
        const { changed, commit } = buildDeltaPayload(files);
        const res = await apiClient.getEnvStatus(taskId, changed);
        if (res.success) {
          commit();
          setEnvStatus(res);
        }
      } catch (err) {
        console.warn('Env status check warning:', err.message);
      } finally {
        setEnvLoading(false);
      }
    },
    [taskId, apiClient, buildDeltaPayload]
  );

  const createVenv = useCallback(
    async (files = []) => {
      if (!taskId) return;
      try {
        setCreatingVenv(true);
        const { changed, commit } = buildDeltaPayload(files);
        const res = await apiClient.createVenv(taskId, 'venv', changed);
        if (res.success) {
          commit();
          setEnvStatus(res);
          setExecutionResult({
            stdout: `${res.message || 'Virtual environment created and activated.'}\n`,
            stderr: '',
            executionTimeMs: 0,
            exitCode: 0,
            success: true,
            detectedLanguage: 'Python',
            command: 'python -m venv venv',
          });
        }
      } catch (err) {
        setExecutionResult({
          stdout: '',
          stderr: err.message || 'Failed to create virtual environment.',
          executionTimeMs: 0,
          exitCode: 1,
          success: false,
          command: 'python -m venv venv',
        });
      } finally {
        setCreatingVenv(false);
      }
    },
    [taskId]
  );

  const runSession = useCallback(
    async ({
      files = [],
      code = '',
      entryFile = 'main.py',
      rawCommand = '',
      skillSlug = 'python',
      commandLabel = '',
    }) => {
      const cmdDisplay =
        commandLabel ||
        rawCommand ||
        `${detectLanguageInfo(entryFile, skillSlug).runPrefix || 'run'} ${entryFile}`.trim();

      try {
        setRunning(true);
        setTerminalSessionId(null);
        setVisualReport(null);
        setExecutionResult({
          stdout: '',
          stderr: '',
          executionTimeMs: 0,
          exitCode: 0,
          success: true,
          detectedLanguage: rawCommand ? 'Shell' : detectLanguageInfo(entryFile, skillSlug).label,
          command: cmdDisplay,
        });

        const { changed, commit } = buildDeltaPayload(files);

        const startRes = await apiClient.startTerminal(taskId, {
          code,
          projectFiles: changed,
          entryFile,
          rawCommand,
          skillSlug,
        });

        if (!startRes.success || !startRes.sessionId) {
          throw new Error(startRes.message || 'Failed to start terminal session.');
        }

        commit();

        if (startRes.cwd !== undefined) setCwd(startRes.cwd);
        if (startRes.venv) {
          setEnvStatus((prev) => (prev ? { ...prev, venv: startRes.venv } : { venv: startRes.venv, summary: { totalRequired: 0, installed: 0, missing: 0, conflicts: 0 } }));
        }

        setTerminalSessionId(startRes.sessionId);
        setExecutionResult((prev) => ({
          ...(prev || {}),
          detectedLanguage: startRes.detectedLanguage || prev?.detectedLanguage,
        }));

        await apiClient.streamTerminal(taskId, startRes.sessionId, {
          onStdout: (chunk) => {
            setExecutionResult((prev) => ({
              ...(prev || {}),
              stdout: (prev?.stdout || '') + chunk,
            }));
          },
          onStderr: (chunk) => {
            setExecutionResult((prev) => ({
              ...(prev || {}),
              stderr: (prev?.stderr || '') + chunk,
            }));
          },
          onPreview: (info) => {
            if (info?.previewUrl) {
              setLivePreviewUrl(getFullPreviewUrl(info.previewUrl));
            }
          },
          onReport: (report) => {
            if (report) {
              setVisualReport(report);
            }
          },
          onExit: (info) => {
            setExecutionResult((prev) => ({
              ...(prev || {}),
              executionTimeMs: info?.executionTimeMs ?? 0,
              exitCode: info?.exitCode ?? 0,
              success: (info?.exitCode ?? 0) === 0,
            }));
            if (info?.previewUrl) {
              setLivePreviewUrl(getFullPreviewUrl(info.previewUrl));
            }
            if (info?.cwd !== undefined) setCwd(info.cwd);
            if (info?.venv) {
              setEnvStatus((prev) => (prev ? { ...prev, venv: info.venv } : prev));
            }
            if (info?.requirementsContent !== undefined) {
              onRequirementsUpdated?.(info.requirementsContent);
            }
            if (info?.refreshDeps) {
              refreshEnv(files);
            }
            setTerminalSessionId(null);
            setRunning(false);
          },
        });
      } catch (err) {
        setExecutionResult((prev) => ({
          stdout: prev?.stdout || '',
          stderr: (prev?.stderr || '') + (err.message || 'Execution error occurred.'),
          executionTimeMs: 0,
          exitCode: 1,
          success: false,
          command: cmdDisplay,
        }));
      } finally {
        setTerminalSessionId(null);
        setRunning(false);
      }
    },
    [taskId, refreshEnv, onRequirementsUpdated, apiClient]
  );

  const sendInput = useCallback(
    async (inputStr) => {
      if (!terminalSessionId) return;
      setExecutionResult((prev) => ({
        ...(prev || {}),
        stdout: (prev?.stdout || '') + `${inputStr}\n`,
      }));
      try {
        await apiClient.sendTerminalInput(taskId, terminalSessionId, inputStr);
      } catch (err) {
        setExecutionResult((prev) => ({
          ...(prev || {}),
          stderr: (prev?.stderr || '') + `\n[Input Error]: ${err.message}`,
        }));
      }
    },
    [taskId, terminalSessionId, apiClient]
  );

  const stopProcess = useCallback(async () => {
    if (!terminalSessionId) return;
    try {
      await apiClient.stopTerminal(taskId, terminalSessionId);
    } catch {}
    setTerminalSessionId(null);
    setRunning(false);
  }, [taskId, terminalSessionId, apiClient]);

  const clearOutput = useCallback(() => {
    setExecutionResult(null);
    setVisualReport(null);
  }, []);

  const stopPreview = useCallback(async () => {
    try {
      await apiClient.stopPreview(taskId);
    } catch {}
    setLivePreviewUrl('');
  }, [taskId, apiClient]);

  return {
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
  };
};
