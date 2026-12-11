import React from 'react';
import { FileText, Shield } from 'lucide-react';

export const TermsConditions = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-[#E2E8F0]">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[#C084FC]/10 text-[#C084FC] border border-[#C084FC]/30 mb-3">
          <FileText className="w-3.5 h-3.5" />
          <span>Legal Agreement</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
          Terms of Service
        </h1>
        <p className="text-xs text-slate-400">
          Operated by TRIDIN SOFTWARE PRIVATE LIMITED • Effective Date: December 2026
        </p>
      </div>

      <div className="bg-[#140F28]/90 rounded-3xl p-8 sm:p-10 border border-[#322659]/80 shadow-harbor-sm space-y-7 text-xs sm:text-sm text-[#C0C7D1] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. Acceptance of Terms</h2>
          <p>
            By accessing, browsing, or using <strong className="text-white">CoderHarbor</strong> (operated by{' '}
            <strong className="text-white">TRIDIN SOFTWARE PRIVATE LIMITED</strong>, Chennai, India), you agree to be legally bound by these Terms of Service, our Privacy Policy, and our License &amp; Refund Policy. If you do not agree, please discontinue use of the platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. Platform Scope &amp; Services</h2>
          <p>
            CoderHarbor provides: (a) a curated digital software repository and project showcase; (b) an internal Employee Skill Curriculum, Project Deliverable, and Admin Review workspace; and (c) isolated sandbox execution and preview environments for code verification.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. User Accounts &amp; Role-Based Access</h2>
          <ul className="list-disc list-inside space-y-1.5 text-slate-300">
            <li>You are responsible for safeguarding your login credentials and all actions taken under your account.</li>
            <li>Employee and Admin portals are governed by strict Role-Based Access Control (RBAC). Attempting to access unauthorized endpoints or another user&apos;s workspace is strictly prohibited.</li>
            <li>CoderHarbor reserves the right to suspend or terminate accounts that violate platform policies or compromise system security.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. Intellectual Property &amp; Code Ownership</h2>
          <p>
            All platform branding, UI components, curated templates, and documentation on CoderHarbor are the intellectual property of TRIDIN SOFTWARE PRIVATE LIMITED or its respective contributors. Downloads and project usages are governed strictly by the applicable item license.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">5. Acceptable Use &amp; Sandbox Conduct</h2>
          <ul className="list-disc list-inside space-y-1.5 text-slate-300">
            <li>Do not upload malicious payloads, crypto-miners, reverse shells, or scripts intended to probe host infrastructure.</li>
            <li>Do not redistribute paid or private source code archives on public repositories or competing marketplaces.</li>
            <li>Automated scraping, credential stuffing, or denial-of-service attempts against API or preview endpoints are prohibited.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">6. Pricing, Checkout &amp; Future Releases</h2>
          <p>
            Direct online payment checkout on the public marketplace is currently staged for upcoming release phases (&quot;Coming Soon&quot;). Enterprise licensing and custom software acquisitions are coordinated directly through our support team.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">7. Limitation of Liability &amp; Governing Law</h2>
          <p>
            CoderHarbor provides codebases and sandbox tools on an &quot;as-is&quot; basis without warranties of uninterrupted availability. These Terms are governed by the laws of India, with exclusive jurisdiction in the courts of Chennai, Tamil Nadu.
          </p>
        </section>

        <section className="p-4 rounded-2xl bg-[#0B0F1A] border border-[#322659] flex items-start gap-3">
          <Shield className="w-5 h-5 text-[#C084FC] shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-white">Questions or Legal Notices</p>
            <p className="text-slate-300">
              Contact <span className="text-[#00FFC6] font-mono">hr@tamilinfotechnology.com</span> or call{' '}
              <span className="text-white font-mono">+91 80567 80587</span> — TRIDIN SOFTWARE PRIVATE LIMITED, TECCI PARK, OMR, Chennai 600119.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
