import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { aiAPI, getFullImageUrl } from '../../services/api';
import {
  Bot,
  X,
  Send,
  ArrowRight,
  RotateCcw,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';

const CodeBlock = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-2 rounded-xl overflow-hidden border border-[#322659] bg-[#07050E]">
      <div className="px-3 py-1 bg-[#140F28] border-b border-[#322659]/70 flex items-center justify-between text-[10px] font-mono text-slate-400">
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
      <pre className="p-2.5 overflow-x-auto text-[11px] leading-relaxed font-mono text-emerald-300">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const renderInlineFormatting = (text) => {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic text-slate-200">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-[#0A0713] border border-[#322659] text-[11px] font-mono text-[#C084FC]"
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
    <div className="space-y-1.5 text-[13px] text-[#E2E8F0] leading-relaxed">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const firstNewline = segment.indexOf('\n');
          const lang = firstNewline > 3 ? segment.slice(3, firstNewline).trim() : '';
          const code =
            firstNewline !== -1
              ? segment.slice(firstNewline + 1, -3).trimEnd()
              : segment.slice(3, -3);
          return <CodeBlock key={segIdx} language={lang} code={code} />;
        }

        const lines = segment.split('\n');
        return (
          <div key={segIdx} className="space-y-1">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lineIdx} className="h-1" />;

              if (/^#{1,3}\s+/.test(trimmed)) {
                return (
                  <p key={lineIdx} className="text-[13px] font-bold text-[#C084FC] pt-0.5">
                    {renderInlineFormatting(trimmed.replace(/^#{1,3}\s+/, ''))}
                  </p>
                );
              }

              if (/^[-*•]\s+/.test(trimmed)) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-[#C084FC] mt-0.5">•</span>
                    <span className="flex-1">
                      {renderInlineFormatting(trimmed.replace(/^[-*•]\s+/, ''))}
                    </span>
                  </div>
                );
              }

              if (/^\d+\.\s+/.test(trimmed)) {
                const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-[#C084FC] font-semibold shrink-0">{match[1]}</span>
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

const formatTime = (ts) =>
  new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const HarborAICopilot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const quickPrompts = [
    'Show free projects',
    'SQL query for duplicate rows',
    'Power BI YoY Growth DAX',
    'Python Gen AI projects',
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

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
      timestamp: Date.now(),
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
            matches: Array.isArray(res.matches) ? res.matches : [],
            timestamp: Date.now(),
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            isError: true,
            content: res.message || 'Sorry, I could not reply right now. Please try again.',
            matches: [],
            timestamp: Date.now(),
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
          content: err.message || 'Connection error. Please try sending your message again.',
          matches: [],
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setPrompt('');
    inputRef.current?.focus();
  };

  return (
    <>
      {/* Floating Chat Launcher */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 group flex items-center gap-3 px-4 py-3 rounded-full bg-[#140F28]/95 border border-[#A855F7]/50 hover:border-[#C084FC] shadow-harbor-glow hover:shadow-purple-glow transition-all duration-300 backdrop-blur-xl animate-fadeIn hover:scale-105"
        >
          <div className="relative">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#140F28] absolute -bottom-0.5 -right-0.5" />
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#A855F7] to-[#C084FC] flex items-center justify-center text-white">
              <MessageCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-left pr-1">
            <p className="text-xs font-extrabold text-white leading-tight">Harbor AI</p>
            <p className="text-[10px] text-emerald-400 font-medium leading-tight">Chat online</p>
          </div>
        </button>
      )}

      {/* Normal Chat Window */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-end sm:justify-end sm:p-6 bg-[#0A0713]/60 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none animate-fadeIn pointer-events-auto">
          <div className="w-full sm:w-[420px] h-[88vh] sm:h-[600px] bg-[#0E0A1C] border border-[#A855F7]/40 rounded-t-3xl sm:rounded-3xl shadow-2xl shadow-black/70 overflow-hidden flex flex-col text-[#E2E8F0]">
            {/* Chat Header */}
            <div className="px-4 py-3.5 bg-[#140F28] border-b border-[#322659]/70 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#A855F7] to-[#C084FC] flex items-center justify-center text-white shadow-md">
                    <Bot className="w-5 h-5" />
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#140F28] absolute bottom-0 right-0" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">Harbor AI</h3>
                  <p className="text-[11px] text-emerald-400 font-medium">Online</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    title="Clear chat"
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#322659]/50 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close chat"
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#322659]/50 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Messages Scroll Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#0B0816]">
              {/* Welcome Chat Bubble */}
              <div className="flex items-end gap-2">
                <div className="w-7 h-7 rounded-full bg-[#1C1636] border border-[#322659] flex items-center justify-center text-[#C084FC] shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="max-w-[82%] space-y-2">
                  <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-[#16112B] border border-[#2A204E] text-[13px] text-[#E2E8F0] leading-relaxed">
                    Hi! Ask me anything — coding help, SQL, Power BI, Python, math, or CoderHarbor projects.
                  </div>
                  {messages.length === 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {quickPrompts.map((qp, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAskAI(qp)}
                          className="px-2.5 py-1 rounded-full bg-[#181230] hover:bg-[#A855F7]/20 border border-[#322659] hover:border-[#A855F7]/60 text-[11px] text-slate-300 hover:text-white transition"
                        >
                          {qp}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Conversation Messages */}
              {messages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end animate-fadeIn">
                    <div className="max-w-[80%] flex flex-col items-end">
                      <div className="px-3.5 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-br from-[#9333EA] to-[#7E22CE] text-[13px] text-white leading-relaxed shadow-sm">
                        {msg.content}
                      </div>
                      {msg.timestamp && (
                        <span className="text-[10px] text-slate-500 mt-1 px-1">
                          {formatTime(msg.timestamp)}
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex items-end gap-2 animate-fadeIn">
                    <div className="w-7 h-7 rounded-full bg-[#1C1636] border border-[#322659] flex items-center justify-center text-[#C084FC] shrink-0">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                    <div className="max-w-[84%] space-y-2">
                      <div
                        className={`px-3.5 py-2.5 rounded-2xl rounded-bl-sm border ${
                          msg.isError
                            ? 'bg-rose-950/50 border-rose-800 text-rose-200'
                            : 'bg-[#16112B] border-[#2A204E] text-[#E2E8F0]'
                        }`}
                      >
                        {msg.isError ? (
                          <p className="text-[13px]">{msg.content}</p>
                        ) : (
                          <FormattedAnswer content={msg.content} />
                        )}
                      </div>

                      {/* Optional Project Cards only when projects matched */}
                      {Array.isArray(msg.matches) && msg.matches.length > 0 && (
                        <div className="space-y-1.5">
                          {msg.matches.map((m) => (
                            <Link
                              key={m.id}
                              to={`/projects/${m.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="p-2.5 rounded-xl bg-[#140F28] border border-[#322659] hover:border-[#A855F7]/70 transition flex items-center justify-between gap-2.5 group"
                            >
                              <div className="flex items-center gap-2.5 overflow-hidden">
                                <img
                                  src={getFullImageUrl(m.thumbnail)}
                                  alt={m.title}
                                  className="w-9 h-9 rounded-lg object-cover shrink-0 border border-[#322659]"
                                />
                                <div className="overflow-hidden">
                                  <p className="text-xs font-semibold text-white truncate group-hover:text-[#C084FC] transition">
                                    {m.title}
                                  </p>
                                  <p className="text-[10px] text-slate-400 truncate">
                                    {m.isFree ? 'Free' : `₹${m.price}`} • {m.shortDescription}
                                  </p>
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#C084FC] shrink-0" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {msg.timestamp && (
                        <span className="text-[10px] text-slate-500 block px-1">
                          {formatTime(msg.timestamp)}
                        </span>
                      )}
                    </div>
                  </div>
                )
              )}

              {/* Typing Bubble */}
              {loading && (
                <div className="flex items-end gap-2 animate-fadeIn">
                  <div className="w-7 h-7 rounded-full bg-[#1C1636] border border-[#322659] flex items-center justify-center text-[#C084FC] shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-[#16112B] border border-[#2A204E] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C084FC] animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C084FC] animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C084FC] animate-bounce" />
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAskAI();
              }}
              className="p-3 bg-[#140F28] border-t border-[#322659]/70 flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2.5 rounded-full bg-[#0A0713] border border-[#322659] text-[13px] text-white placeholder-slate-500 focus:outline-none focus:border-[#A855F7] transition"
              />
              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                aria-label="Send message"
                className="w-10 h-10 rounded-full bg-gradient-to-r from-[#A855F7] to-[#9333EA] text-white flex items-center justify-center transition hover:brightness-110 disabled:opacity-40 shrink-0 shadow-md"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
