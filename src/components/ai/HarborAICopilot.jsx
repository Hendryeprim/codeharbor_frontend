import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { aiAPI, getFullImageUrl } from '../../services/api';
import {
  Sparkles,
  Bot,
  X,
  Send,
  Loader2,
  ArrowRight,
  Cpu,
  Layers,
  RotateCcw,
  Copy,
  Check,
  User,
} from 'lucide-react';

const CodeBlock = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-2.5 rounded-xl overflow-hidden border border-[#322659] bg-[#07050E]">
      <div className="px-3 py-1.5 bg-[#140F28] border-b border-[#322659]/70 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span className="uppercase">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-slate-300 hover:text-[#C084FC] transition"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[11px] leading-relaxed font-mono text-emerald-300">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const renderInlineFormatting = (text) => {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-bold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-[#1C1636] border border-[#322659] text-[11px] font-mono text-[#C084FC]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
};

const FormattedAnswer = ({ content }) => {
  if (!content) return null;

  const segments = String(content).split(/(```[\w-]*\n[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-xs text-[#E2E8F0] leading-relaxed">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const firstNewline = segment.indexOf('\n');
          const lang = firstNewline > 3 ? segment.slice(3, firstNewline).trim() : '';
          const code = firstNewline !== -1 ? segment.slice(firstNewline + 1, -3).trimEnd() : segment.slice(3, -3);
          return <CodeBlock key={segIdx} language={lang} code={code} />;
        }

        const lines = segment.split('\n');
        return (
          <div key={segIdx} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lineIdx} className="h-1" />;

              if (/^#{1,3}\s+/.test(trimmed)) {
                return (
                  <p key={lineIdx} className="text-xs font-extrabold text-[#C084FC] pt-1">
                    {renderInlineFormatting(trimmed.replace(/^#{1,3}\s+/, ''))}
                  </p>
                );
              }

              if (/^[-*•]\s+/.test(trimmed)) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-[#A855F7] mt-0.5">•</span>
                    <span className="flex-1">{renderInlineFormatting(trimmed.replace(/^[-*•]\s+/, ''))}</span>
                  </div>
                );
              }

              if (/^\d+\.\s+/.test(trimmed)) {
                const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-[#C084FC] font-bold shrink-0">{match[1]}</span>
                    <span className="flex-1">{renderInlineFormatting(match[2])}</span>
                  </div>
                );
              }

              return <p key={lineIdx}>{renderInlineFormatting(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
};

export const HarborAICopilot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const scrollRef = useRef(null);

  const quickPrompts = [
    'Show me free projects available on CoderHarbor',
    'Write a SQL query to find duplicate rows',
    'How do I calculate YoY Growth % in Power BI DAX?',
    'Recommend a Python Gen AI or React SaaS project',
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const handleAskAI = async (queryText) => {
    const q = (queryText ?? prompt).trim();
    if (!q || loading) return;

    const history = messages.slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: q,
    };

    setMessages((prev) => [...prev, userMsg]);
    setPrompt('');
    setLoading(true);

    try {
      const res = await aiAPI.matchProject({ prompt: q, history });
      if (res.success && res.aiInsight?.summary) {
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: res.aiInsight.summary,
            detectedDomain: res.aiInsight.detectedDomain,
            aiConfidence: res.aiInsight.aiConfidence,
            provider: res.aiInsight.provider,
            matches: Array.isArray(res.matches) ? res.matches : [],
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            isError: true,
            content: res.message || 'Harbor AI could not process this request right now.',
            matches: [],
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          isError: true,
          content: err.message || 'Failed to connect to Harbor AI service.',
          matches: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setPrompt('');
  };

  return (
    <>
      {/* Floating Launcher Pill */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 group flex items-center gap-3 px-5 py-3 rounded-full bg-[#140F28]/90 border border-[#A855F7]/50 hover:border-[#C084FC] shadow-harbor-glow hover:shadow-purple-glow transition-all duration-300 backdrop-blur-xl animate-fadeIn hover:scale-105"
        >
          <div className="relative">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C084FC] absolute -top-0.5 -right-0.5 animate-ping" />
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#A855F7] to-[#C084FC] flex items-center justify-center text-white font-black">
              <Bot className="w-5 h-5" />
            </div>
          </div>
          <div className="text-left">
            <p className="text-[10px] uppercase font-bold tracking-wider text-[#C084FC] leading-none">
              Next-Gen Copilot
            </p>
            <p className="text-xs font-extrabold text-[#E2E8F0] group-hover:text-white transition">
              Harbor AI Copilot
            </p>
          </div>
        </button>
      )}

      {/* Copilot Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#0A0713]/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl bg-[#0E0A1C] border border-[#A855F7]/40 sm:rounded-3xl shadow-harbor-lg overflow-hidden flex flex-col max-h-[90vh] text-[#E2E8F0]">
            {/* Header */}
            <div className="px-6 py-4 bg-[#140F28]/80 border-b border-[#322659]/60 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#A855F7] via-[#A855F7] to-[#C084FC] p-0.5 shadow-purple-glow">
                  <div className="w-full h-full bg-[#0A0713] rounded-[10px] flex items-center justify-center text-[#C084FC]">
                    <Bot className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-white">Harbor AI Copilot</h3>
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[#C084FC]/10 text-[#C084FC] border border-[#C084FC]/30">
                      Q&A + Project Finder
                    </span>
                  </div>
                  <p className="text-[11px] text-[#C0C7D1]">
                    Ask anything about coding, data analytics, architecture, or CoderHarbor projects
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    title="New Chat"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-[#322659]/50 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">New Chat</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#322659]/50 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Content Body */}
            <div ref={scrollRef} className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Initial Greeting */}
              {messages.length === 0 && !loading && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#140F28]/70 border border-[#322659]/60 space-y-2">
                    <p className="text-xs font-semibold text-[#A855F7] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#C084FC]" />
                      <span>Ask Any Question to Harbor AI</span>
                    </p>
                    <p className="text-xs text-[#C0C7D1] leading-relaxed">
                      Ask technical questions (SQL, Power BI DAX, Python, Excel, React, Node.js, Gen AI, DevOps), calculations, or ask me to find matching free/paid projects inside CoderHarbor.
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">
                      Try Asking
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {quickPrompts.map((qp, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAskAI(qp)}
                          className="px-3 py-1.5 rounded-xl bg-[#1C1636] hover:bg-[#A855F7]/20 border border-[#322659] hover:border-[#A855F7]/50 text-xs text-[#E2E8F0] hover:text-[#C084FC] transition text-left"
                        >
                          {qp}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Conversation Thread */}
              {messages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end animate-fadeIn">
                    <div className="max-w-[85%] flex items-start gap-2.5 flex-row-reverse">
                      <div className="w-7 h-7 rounded-lg bg-[#A855F7]/20 border border-[#A855F7]/40 flex items-center justify-center text-[#C084FC] shrink-0 mt-0.5">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <div className="px-4 py-2.5 rounded-2xl rounded-tr-sm bg-gradient-to-br from-[#A855F7]/25 to-[#C084FC]/15 border border-[#A855F7]/40 text-xs text-white leading-relaxed">
                        {msg.content}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="space-y-3 animate-fadeIn">
                    <div
                      className={`p-4 rounded-2xl border space-y-3 ${
                        msg.isError
                          ? 'bg-rose-950/40 border-rose-800 text-rose-300'
                          : 'bg-gradient-to-br from-[#140F28] via-[#0E0A1C] to-[#1C1636] border-[#A855F7]/30 shadow-harbor-glow'
                      }`}
                    >
                      {!msg.isError && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#322659]/60">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#C084FC] flex items-center gap-1.5">
                            <Cpu className="w-3.5 h-3.5" />
                            <span>{msg.detectedDomain || 'Harbor AI Response'}</span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            {msg.provider && (
                              <span className="px-2 py-0.5 rounded text-[9px] font-mono uppercase bg-[#1C1636] text-slate-300 border border-[#322659]">
                                {msg.provider}
                              </span>
                            )}
                            {msg.aiConfidence && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#C084FC]/15 text-[#C084FC] border border-[#C084FC]/40">
                                {msg.aiConfidence}
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {msg.isError ? (
                        <p className="text-xs">{msg.content}</p>
                      ) : (
                        <FormattedAnswer content={msg.content} />
                      )}
                    </div>

                    {/* Matched Projects (only when actual catalog matches exist) */}
                    {Array.isArray(msg.matches) && msg.matches.length > 0 && (
                      <div className="pl-1">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#C0C7D1] mb-2.5 flex items-center gap-2">
                          <Layers className="w-3.5 h-3.5 text-[#A855F7]" />
                          <span>Matched Projects ({msg.matches.length})</span>
                        </h4>

                        <div className="space-y-2.5">
                          {msg.matches.map((m) => (
                            <div
                              key={m.id}
                              className="p-3 rounded-2xl bg-[#140F28]/90 border border-[#322659] hover:border-[#A855F7]/60 transition flex items-center justify-between gap-3 group"
                            >
                              <div className="flex items-center gap-3 overflow-hidden">
                                <img
                                  src={getFullImageUrl(m.thumbnail)}
                                  alt={m.title}
                                  className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[#322659]"
                                />
                                <div className="overflow-hidden">
                                  <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded text-[9px] font-extrabold bg-[#A855F7]/15 text-[#A855F7] border border-[#A855F7]/30">
                                      {m.aiMatchScore}% Match
                                    </span>
                                    {m.isFree ? (
                                      <span className="text-[9px] font-extrabold text-[#C084FC]">FREE</span>
                                    ) : (
                                      <span className="text-[9px] font-bold text-slate-300">₹{m.price}</span>
                                    )}
                                  </div>
                                  <p className="text-xs font-bold text-white truncate group-hover:text-[#A855F7] transition mt-0.5">
                                    {m.title}
                                  </p>
                                  <p className="text-[10px] text-slate-400 truncate">{m.shortDescription}</p>
                                </div>
                              </div>

                              <Link
                                to={`/projects/${m.slug}`}
                                onClick={() => setIsOpen(false)}
                                className="px-3 py-1.5 rounded-xl bg-[#A855F7] hover:bg-[#C084FC] text-white font-bold text-xs transition shrink-0 flex items-center gap-1 shadow-sm"
                              >
                                <span>Inspect</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              )}

              {/* Loading Indicator */}
              {loading && (
                <div className="p-4 rounded-2xl bg-[#140F28]/70 border border-[#322659]/60 flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-[#C084FC] shrink-0" />
                  <p className="text-xs font-mono text-[#C0C7D1]">
                    Thinking & checking live project catalog...
                  </p>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAskAI();
              }}
              className="p-4 bg-[#140F28]/90 border-t border-[#322659]/60 flex gap-2"
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask any question (e.g. 'How to join tables in SQL?' or 'Show free AI projects')..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#0A0713] border border-[#322659] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#A855F7] transition"
              />
              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#C084FC] text-white font-bold text-xs flex items-center gap-1.5 transition shadow-harbor-glow hover:brightness-110 disabled:opacity-40"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Ask AI</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
