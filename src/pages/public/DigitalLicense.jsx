import React from 'react';
import { CheckCircle2, XCircle, Terminal, RefreshCcw, ShieldCheck } from 'lucide-react';

export const DigitalLicense = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-[#E2E8F0]">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[#C084FC]/10 text-[#C084FC] border border-[#C084FC]/30 mb-3">
          <Terminal className="w-3.5 h-3.5" />
          <span>Legal Framework</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white mb-3">
          License &amp; Refund Policy
        </h1>
        <p className="text-xs sm:text-sm text-[#C0C7D1]">
          Licensing rights, permissible usage, and refund guidelines governing all digital software packages on CoderHarbor.
        </p>
      </div>

      <div className="bg-[#140F28]/90 rounded-3xl p-8 sm:p-10 border border-[#322659]/80 shadow-harbor-sm space-y-8 text-xs sm:text-sm text-[#C0C7D1] leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-base font-bold text-white">1. Grant of Digital Software License</h2>
          <p>
            When you acquire or download a software project or template from CoderHarbor, you are granted a non-exclusive, non-transferable license to use, customize, and deploy the source code for personal, client, or internal enterprise projects in accordance with the tier specified on the product listing.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-base font-bold text-white">2. Permitted Actions vs Prohibited Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/80 space-y-2 text-xs">
              <h3 className="font-bold text-[#C084FC] flex items-center gap-1.5 text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#C084FC]" />
                <span>You May:</span>
              </h3>
              <ul className="list-disc list-inside space-y-1 text-emerald-200">
                <li>Deploy live applications for personal or client use.</li>
                <li>Modify, refactor, and extend the codebase freely.</li>
                <li>Integrate with third-party APIs and databases.</li>
                <li>Host on private or public cloud infrastructure.</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/80 space-y-2 text-xs">
              <h3 className="font-bold text-rose-300 flex items-center gap-1.5 text-sm">
                <XCircle className="w-4 h-4 text-rose-400" />
                <span>You May NOT:</span>
              </h3>
              <ul className="list-disc list-inside space-y-1 text-rose-200">
                <li>Re-sell or re-distribute raw source code archives.</li>
                <li>Upload proprietary files to public Git repositories.</li>
                <li>Claim original authorship of foundational templates.</li>
                <li>Sub-license to competitor marketplace entities.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-white">3. Open-Source &amp; Free Deliverables</h2>
          <p>
            Items designated as &quot;FREE&quot; in the CoderHarbor catalogue are governed under the MIT or Apache 2.0 license as noted in the repository manifest, and may be used for learning and evaluation.
          </p>
        </section>

        <section className="space-y-3 pt-4 border-t border-[#322659]/70">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <RefreshCcw className="w-4 h-4 text-[#00FFC6]" />
            <span>4. Refund &amp; Cancellation Policy</span>
          </h2>
          <ul className="list-disc list-inside space-y-1.5 text-slate-300">
            <li><strong className="text-white">Digital Goods Nature:</strong> Because source code archives are downloadable digital products, completed purchases are generally non-refundable once the archive has been downloaded.</li>
            <li><strong className="text-white">Eligible Refund Cases:</strong> A full refund or replacement is issued within <strong className="text-white">7 business days</strong> if: (a) a duplicate payment occurred, (b) the downloaded archive is corrupted and our engineering team cannot supply a working build within 72 hours, or (c) the deliverables materially differ from the listed technical specification.</li>
            <li><strong className="text-white">How to Request a Refund:</strong> Email your order ID and issue details to <span className="text-[#00FFC6] font-mono">hr@tamilinfotechnology.com</span>. Approved refunds are processed back to the original payment method within 5–7 working days.</li>
          </ul>
        </section>

        <section className="p-4 rounded-2xl bg-[#0B0F1A] border border-[#322659] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#C084FC] shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-white">Licensing &amp; Billing Support</p>
            <p className="text-slate-300">
              Reach us at <span className="text-[#00FFC6] font-mono">hr@tamilinfotechnology.com</span> or{' '}
              <span className="text-white font-mono">+91 80567 80587</span> for custom enterprise licensing or refund assistance.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
