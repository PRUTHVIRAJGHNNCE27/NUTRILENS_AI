import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Bot, Send, User as UserIcon } from 'lucide-react';
import { chatApi } from '../services/api';
import type { ChatMessage } from '../types';
import { Card } from '../components/ui/Card';
import { FeedbackBanner, LoadingState } from '../components/ui/FeedbackBanner';

const QUICK_PROMPTS = [
  'How should I read Added Sugar and Sodium on a food label?',
  'What does a low Vitamin D (25-OH) lab marker mean in general?',
  'How is BMI calculated and what are its limitations?',
];

export const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatApi
      .history()
      .then((res) => setMessages(res.data.data))
      .catch(() => setError('Could not load chat history.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError(null);
    setInput('');
    setSending(true);

    const optimisticUser: ChatMessage = {
      id: `temp_${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const res = await chatApi.send(trimmed);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUser.id),
        res.data.data.userMessage,
        res.data.data.assistantMessage,
      ]);
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticUser.id));
      setError('Failed to get a response from the AI Nutritionist. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading AI Nutritionist..." />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0B2545]">AI Nutritionist</h1>
        <p className="text-sm text-slate-500 mt-1">
          Ask questions about nutrition labels, general lab markers, and healthy eating habits.
        </p>
      </div>

      {error && <FeedbackBanner variant="error" message={error} onDismiss={() => setError(null)} />}

      <Card className="!p-0 overflow-hidden">
        {/* Quick Prompts */}
        <div className="px-5 py-3 bg-[#F8FBFF] border-b border-[#E2ECF5] flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              disabled={sending}
              className="text-xs px-3 py-1.5 rounded-full bg-white border border-[#D1E5F9] text-[#0B2545] font-medium hover:bg-[#E8F2FC] transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Message List */}
        <div className="h-[460px] overflow-y-auto p-5 space-y-4 bg-white">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 px-6">
              <Bot className="w-10 h-10 text-[#10B981] mb-2" />
              <p className="text-sm font-semibold text-[#0B2545]">Start a conversation</p>
              <p className="text-xs mt-1 max-w-sm">
                Ask about food labels, nutrients, BMI, or general lab marker definitions.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-xl bg-[#0B2545] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-[#10B981]" />
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#0B2545] text-white rounded-tr-sm'
                        : 'bg-[#F4F8FC] text-[#0F172A] border border-[#E2ECF5] rounded-tl-sm'
                    }`}
                  >
                    <p>{msg.content}</p>
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200/70 flex flex-wrap gap-1.5">
                        {msg.sources.map((src, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white text-[#0B2545] border border-slate-200"
                          >
                            <BookOpen className="w-3 h-3 text-[#10B981]" />
                            {src.organization}: {src.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#059669] border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
                      <UserIcon className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex gap-3 items-center text-xs text-slate-500">
              <div className="w-8 h-8 rounded-xl bg-[#0B2545] text-white flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#10B981] animate-pulse" />
              </div>
              <span>Thinking with nutrition references...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 bg-[#F8FBFF] border-t border-[#E2ECF5] flex gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a nutrition or lab-marker question..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 focus:border-[#10B981]"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-sm font-semibold disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </Card>
    </div>
  );
};
