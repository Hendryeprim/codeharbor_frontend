import React from 'react';
import { ShieldCheck, Lock, Server, FileArchive, CheckCircle2, Mail } from 'lucide-react';

export const SourceCodeEscrow = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-[#E2E8F0]">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[#00FFC6]/10 text-[#00FFC6] border border-[#00FFC6]/30 mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Escrow &amp; Security Protocol</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white mb-3">
          Source Code Escrow &amp; Security
        </h1>
        <p className="text-xs sm:text-sm text-[#C0C7D1]">
          How CoderHarbor protects source code integrity, private archive custody, and isolated sandbox verification.
        </p>
      </div>

      <div className="bg-[#140F28]/90 rounded-3xl p-8 sm:p-10 border border-[#322659]/80 shadow-harbor-sm space-y-8 text-xs sm:text-sm text-[#C0C7D1] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <FileArchive className="w-4 h-4 text-[#C084FC]" />
            <span>1. Private Archive Custody &amp; Integrity</span>
          </h2>
          <p>
            Every source-code archive uploaded to CoderHarbor is stored in a non-public, access-controlled private storage vault (<span className="font-mono text-cyan-300">storage/private</span>). Private project packages are never exposed via public static URLs and are served exclusively after authenticated role and entitlement verification.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-[#00FFC6]" />
            <span>2. Isolated Sandbox Verification</span>
          </h2>
          <p>
            Before deliverables are approved or released, administrators can inspect codebases inside isolated execution sandboxes with bounded timeouts, separate temporary workspaces, and automated dependency resolution across Python, Node.js, Java, SQL/PL-SQL, and test suites.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-purple-400" />
            <span>3. Escrow Release &amp; Continuity Protections</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#0B0F1A] border border-slate-800 space-y-1.5">
              <p className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Versioned Snapshot Retention</span>
              </p>
              <p className="text-slate-400">
                Submitted deliverables are tracked by version number (`v1`, `v2`, ...) with timestamps, validation reports, and execution logs.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#0B0F1A] border border-slate-800 space-y-1.5">
              <p className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Verified Access Audit Trail</span>
              </p>
              <p className="text-slate-400">
                Every download, review decision, and escrow release is recorded with user identity and timestamp for compliance.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. Responsible Security Disclosure</h2>
          <p>
            If you discover a security vulnerability or unauthorized access issue on CoderHarbor, please report it immediately to our engineering security desk. We commit to acknowledging valid reports within 24 hours.
          </p>
        </section>

        <section className="p-4 rounded-2xl bg-[#0B0F1A] border border-[#322659] flex items-start gap-3">
          <Mail className="w-5 h-5 text-[#00FFC6] shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-white">Escrow &amp; Security Desk — TRIDIN SOFTWARE PRIVATE LIMITED</p>
            <p className="text-slate-300">
              Email <span className="text-[#00FFC6] font-mono">hr@tamilinfotechnology.com</span> or call{' '}
              <span className="text-white font-mono">+91 80567 80587</span>.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
