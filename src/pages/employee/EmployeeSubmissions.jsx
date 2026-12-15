import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { employeeAPI } from '../../services/api';
import { UploadCloud, Layers, FileCode, Github, CheckCircle2, ArrowRight, AlertCircle } from 'lucide-react';

export const EmployeeSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const res = await employeeAPI.getSubmissions();
      if (res.success) {
        setSubmissions(res.submissions || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load submissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
          <UploadCloud className="w-6 h-6 text-[#00FFC6]" />
          <span>My Submissions & Deliverable Versions</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Historical timeline of submitted versions, code artifacts, automated test outcomes, and administrator evaluations.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-800 rounded-2xl text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#00FFC6]"></div>
        </div>
      ) : submissions.length === 0 ? (
        <div className="p-12 text-center bg-[#0F172A] border border-[#334155] rounded-3xl text-slate-400 text-xs">
          No project deliverables submitted yet.
        </div>
      ) : (
        <div className="space-y-6">
          {submissions.map((sub) => (
            <div key={sub.id} className="p-6 rounded-3xl bg-[#0F172A] border border-[#334155] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-950 text-[#00FFC6] border border-cyan-500/30">
                    {sub.project?.projectType}
                  </span>
                  <h2 className="text-lg font-black text-white mt-1">{sub.project?.title}</h2>
                </div>
                <div className="flex items-center gap-2 self-start">
                  <Link
                    to={`/employee/projects/${sub.projectId}`}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5"
                  >
                    <span>Project Page</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Versions List */}
              <div className="space-y-3">
                {sub.versions?.map((v) => {
                  const latestExec = v.executions?.[0] || null;
                  const latestFeedback = v.feedbacks?.[0] || null;

                  return (
                    <div
                      key={v.id}
                      className="p-4 rounded-2xl bg-[#131B2E] border border-slate-700/60 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#00FFC6] bg-cyan-950/60 px-2 py-0.5 rounded">
                            Version {v.versionNumber}
                          </span>
                          <span className="text-slate-400 text-[11px]">
                            {new Date(v.createdAt).toLocaleString()}
                          </span>
                        </div>
                        {v.fileName && (
                          <div className="flex items-center gap-1.5 text-slate-300 font-mono text-[11px]">
                            <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{v.fileName}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 pt-1">
                          {v.githubUrl && (
                            <a
                              href={v.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white flex items-center gap-1 font-mono text-[11px]"
                            >
                              <Github className="w-3 h-3" />
                              <span>GitHub</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Synchronized Submission & Feedback Status */}
                      <div className="flex flex-col md:items-end gap-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400 uppercase font-mono">Status:</span>
                          <span
                            className={`font-mono font-bold px-2.5 py-0.5 rounded text-[10px] ${
                              latestFeedback?.status === 'REVISION_REQUESTED'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : latestFeedback?.status === 'REJECTED'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            }`}
                          >
                            {latestFeedback?.status === 'APPROVED'
                              ? 'APPROVED'
                              : latestFeedback?.status === 'REVISION_REQUESTED'
                              ? 'REVISION REQUIRED'
                              : latestFeedback?.status === 'REJECTED'
                              ? 'REJECTED'
                              : 'SUBMITTED SUCCESSFULLY'}
                          </span>
                        </div>

                        {latestFeedback && (
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-400 uppercase font-mono">Decision:</span>
                            <span
                              className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                                latestFeedback.status === 'APPROVED'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : 'bg-rose-500/20 text-rose-400'
                              }`}
                            >
                              {latestFeedback.status.replace('_', ' ')}
                            </span>
                            {latestFeedback.overallScore != null && (
                              <span className="text-white font-mono font-black">{latestFeedback.overallScore}/100</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
