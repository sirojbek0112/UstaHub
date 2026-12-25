import React, { useEffect, useState, useRef } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useApp } from '../../contexts/AppContext';
import type { ConversationRecord, MessageRecord, Specialist } from '../../types';

interface ChatPanelProps {
  mode: 'customer' | 'specialist';
  targetSpecialist?: Specialist | null;
  onTargetConsumed?: () => void;
}

export function ChatPanel({ mode, targetSpecialist, onTargetConsumed }: ChatPanelProps) {
  const { firebaseUser, profile, showToast } = useApp();
  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const uid = firebaseUser?.uid;

  // Listen to user's conversations
  useEffect(() => {
    if (!uid) return;
    const field = mode === 'specialist' ? 'specialistUid' : 'customerUid';
    const q = query(
      collection(db, 'conversations'),
      where(field, '==', uid),
      limit(30)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ConversationRecord, 'id'>),
        }));
        setConversations(list);
        if (!activeConvId && list.length > 0) {
          setActiveConvId(list[0].id);
        }
      },
      (error) => {
        console.warn('Conversations listener error:', error);
      }
    );
    return unsub;
  }, [uid, mode, activeConvId]);

  // Auto-open/create conversation when redirected from a specialist profile
  useEffect(() => {
    if (!uid || !targetSpecialist) return;
    const convId = `${uid}_${targetSpecialist.id}`.replace(/[^a-zA-Z0-9_-]/g, '_');
    const createOrOpen = async () => {
      try {
        await setDoc(
          doc(db, 'conversations', convId),
          {
            customerUid: uid,
            customerName: profile?.displayName || firebaseUser?.displayName || 'Mijoz',
            specialistUid: targetSpecialist.uid,
            specialistId: targetSpecialist.id,
            specialistName: targetSpecialist.name,
            lastMessage: 'Suhbat boshlandi',
            lastSenderUid: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        setActiveConvId(convId);
      } catch (err) {
        console.warn('Create conversation note:', err);
      } finally {
        onTargetConsumed?.();
      }
    };
    createOrOpen();
  }, [uid, targetSpecialist, profile, firebaseUser, onTargetConsumed]);

  // Listen to active conversation messages
  useEffect(() => {
    if (!activeConvId || !uid) return;
    const q = query(
      collection(db, 'conversations', activeConvId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<MessageRecord, 'id'>),
          }))
        );
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
      },
      (error) => {
        console.warn('Messages listener error:', error);
      }
    );
    return unsub;
  }, [activeConvId, uid]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !activeConvId || !draft.trim()) return;
    const text = draft.trim();
    setDraft('');
    setSending(true);
    try {
      await addDoc(collection(db, 'conversations', activeConvId, 'messages'), {
        senderUid: uid,
        senderName: profile?.displayName || firebaseUser?.displayName || 'Foydalanuvchi',
        text,
        read: false,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'conversations', activeConvId), {
        lastMessage: text.slice(0, 200),
        lastSenderUid: uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      showToast('Xabar yuborishda xatolik yuz berdi.', 'error');
      handleFirestoreError(error, OperationType.CREATE, `conversations/${activeConvId}/messages`);
    } finally {
      setSending(false);
    }
  };

  const activeConv = conversations.find((c) => c.id === activeConvId);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 min-h-[480px]">
      {/* Thread List */}
      <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800 overflow-y-auto max-h-[240px] md:max-h-[540px]">
        <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Suhbatlar ({conversations.length})
          </h3>
        </div>
        {conversations.length === 0 ? (
          <div className="p-6 text-center text-xs text-zinc-500">
            Hozircha suhbatlar yo‘q. Mutaxassis profilidan “Xabar yuborish” tugmasini bosing.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {conversations.map((conv) => {
              const title = mode === 'specialist' ? conv.customerName : conv.specialistName;
              const selected = conv.id === activeConvId;
              return (
                <button
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full p-4 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-zinc-100 dark:bg-zinc-800/70'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/30'
                  }`}
                >
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {title}
                  </p>
                  <p className="text-xs text-zinc-500 truncate mt-0.5">{conv.lastMessage}</p>
                </button>
              );
            })}
          </div>
        )}
      </aside>

      {/* Active Chat View */}
      <div className="md:col-span-8 flex flex-col max-h-[540px]">
        {activeConv ? (
          <>
            <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {mode === 'specialist' ? activeConv.customerName : activeConv.specialistName}
                </p>
                <p className="text-xs text-zinc-500">Real vaqt rejimidagi muloqot</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-zinc-50/50 dark:bg-[#09090B]/40">
              {messages.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-8">
                  Birinchi xabaringizni yozib suhbatni boshlang.
                </p>
              ) : (
                messages.map((msg) => {
                  const mine = msg.senderUid === uid;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[78%] px-3.5 py-2.5 text-sm leading-relaxed ${
                          mine
                            ? 'bg-[#A3E635] text-zinc-950'
                            : 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[10px] text-zinc-500 mt-1">{msg.senderName}</span>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="p-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Xabar yozing..."
                className="flex-1 px-3.5 py-2.5 text-sm border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-lime-500"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Yuborish
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-zinc-500">
            <MessageSquare className="w-8 h-8 mb-3 opacity-40" />
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Suhbatni tanlang
            </p>
            <p className="text-xs mt-1">
              Muloqot qilish uchun chap ro‘yxatdan suhbatni oching yoki mutaxassis profilidan xabar yuboring.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
