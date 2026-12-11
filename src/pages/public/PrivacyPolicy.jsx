import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';

export const PrivacyPolicy = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-[#E2E8F0]">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[#C084FC]/10 text-[#C084FC] border border-[#C084FC]/30 mb-3">
          <Lock className="w-3.5 h-3.5" />
          <span>Data Protection</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-400">
          Operated by TRIDIN SOFTWARE PRIVATE LIMITED • Effective Date: December 2026
        </p>
      </div>

      <div className="bg-[#140F28]/90 rounded-3xl p-8 sm:p-10 border border-[#322659]/80 shadow-harbor-sm space-y-7 text-xs sm:text-sm text-[#C0C7D1] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. Information We Collect</h2>
          <ul className="list-disc list-inside space-y-1.5 text-slate-300">
            <li><strong className="text-white">Account &amp; Profile Data:</strong> Name, corporate/personal email, phone number, organization, employee ID, department, designation, and assigned technical skill.</li>
            <li><strong className="text-white">Workspace &amp; Submission Data:</strong> Source code archives, GitHub repository links, execution logs, review scores, and chat messages/attachments (photos, videos, PDFs, documents) exchanged on the platform.</li>
            <li><strong className="text-white">Security &amp; Audit Metadata:</strong> Login timestamps, IP addresses, download records, and action audit trails.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. How We Use Your Information</h2>
          <p>
            We use collected data strictly to authenticate users, deliver assigned skill tasks and project workspaces, run automated sandbox verifications, facilitate Admin-to-Employee communication, maintain download audit integrity, and respond to support requests. We never sell personal data to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. Data Security &amp; Encryption</h2>
          <p>
            Passwords are hashed with <strong className="text-white">bcrypt</strong> prior to database storage. All authenticated routes enforce signed JWT verification, strict CORS policies, Helmet HTTP security headers, API rate limiting, and private storage isolation for project archives.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. Download &amp; Activity Audit Logs</h2>
          <p>
            When downloading authorized source-code packages or accessing escrow repositories, metadata (user ID, timestamp, and IP address) is logged to protect intellectual property and prevent unauthorized distribution.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">5. Data Retention &amp; Account Deletion</h2>
          <p>
            Account and project records are retained while your account remains active. When an administrator permanently deletes an employee account from the Employee Management Hub, associated profile data, submissions, notifications, and workspace directories are purged from active storage.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">6. Your Privacy Rights</h2>
          <p>
            You may request access to, correction of, or deletion of your personal information at any time by contacting our data protection team.
          </p>
        </section>

        <section className="p-4 rounded-2xl bg-[#0B0F1A] border border-[#322659] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#00FFC6] shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-white">Privacy &amp; Data Requests</p>
            <p className="text-slate-300">
              Email <span className="text-[#00FFC6] font-mono">hr@tamilinfotechnology.com</span> or call{' '}
              <span className="text-white font-mono">+91 80567 80587</span> for any privacy-related inquiries.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
