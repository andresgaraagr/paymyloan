"use client";
import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useSite } from "@/app/components/layout/SiteShell";
import { api, toList, ApiError } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { fetchLatestMessages } from "@/app/lib/messages";
import { MESSAGES_READ_EVENT } from "@/app/lib/useUnreadMessages";
import type { Message, MessageThread } from "@/app/types/api";
import { apiErrorMessage } from "@/app/lib/apiErrors";
import { apiErrorText } from "@/app/lib/liveCopy";

const POLL_MS = 8000;
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
// Un hilo es (borrower, empresa del lender): un lender con varias empresas tiene varios.
const threadKey = (th: MessageThread) =>
  `${th.borrowerProfile?.id ?? th.lastMessage.borrowerProfileId}:${th.lastMessage.lenderCompanyId}`;

export default function MessagesView() {
  const searchParams = useSearchParams();
  const targetBorrowerId = searchParams.get("borrowerId");

  const { t, lang } = useSite();
  const m = t.messaging;
  const anonNote = t.uiV13.messages.anon;
  const [threads, setThreads] = useState<MessageThread[] | null>(null);
  const [threadsError, setThreadsError] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sendError, setSendError] = useState("");
  const [notAllowed, setNotAllowed] = useState(false);
  const [text, setText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Los hilos del lender no traen la empresa: la resolvemos desde sus empresas
  const [companyNames, setCompanyNames] = useState<Record<string, string>>({});
  useEffect(() => {
    api<{ lenderCompanies?: { id: string; companyName: string }[] }>(API_ROUTES.lenders.me)
      .then((me) => setCompanyNames(Object.fromEntries((me.lenderCompanies ?? []).map((c) => [c.id, c.companyName]))))
      .catch(() => {});
  }, []);

  const current = threads?.find((th) => threadKey(th) === selectedKey);
  const borrowerId = current?.borrowerProfile?.id ?? current?.lastMessage.borrowerProfileId;
  const lenderCompanyId = current?.lastMessage.lenderCompanyId;
  const hiddenName = lang === "es" ? "Prestatario (identidad oculta)" : "Borrower (identity hidden)";
  const borrowerName = current ? current.borrowerProfile?.user?.name ?? hiddenName : "";

  // ponytail: polling cada POLL_MS en vez de push (SSE/WebSocket) hasta que el back lo ofrezca.
  useEffect(() => {
    const load = async () => {
      try {
        // Consultamos hilos activos y contactos elegibles en paralelo
        const [threadsData, borrowersData] = await Promise.all([
          api(API_ROUTES.lenders.meMessageThreads),
          api(API_ROUTES.lenders.meBorrowers).catch(() => ({ items: [] }))
        ]);
        const list = toList<MessageThread>(threadsData);
        const borrowersList = toList<any>(borrowersData);

        const existingIds = new Set(list.map((th) => th.borrowerProfile?.id ?? th.lastMessage?.borrowerProfileId));
        
        // Solo creamos un hilo falso si el usuario llego por un enlace directo (?borrowerId=X)
        // y todavia no existe un hilo con ese prestatario. Evitamos saturar el sidebar con contactos historicos.
        const dummyThreads = borrowersList
          .filter((b) => b.id === targetBorrowerId && !existingIds.has(b.id) && b.lenderCompanies?.[0])
          .map((b) => ({
            borrowerProfile: b,
            lastMessage: {
              id: "dummy-" + b.id,
              borrowerProfileId: b.id,
              lenderCompanyId: b.lenderCompanies[0].id,
              senderUserId: "",
              senderRole: "BORROWER",
              body: lang === "es" ? "Nueva conversacion..." : "New conversation...",
              readAt: null,
              createdAt: new Date().toISOString()
            },
            unreadCount: 0
          } as unknown as MessageThread));

        // Ponemos el nuevo hilo arriba (si existe) seguido de los hilos activos
        const combinedList = [...dummyThreads, ...list];
        setThreads(combinedList);
        setSelectedKey((cur) => cur ?? (combinedList[0] ? threadKey(combinedList[0]) : null));
        setThreadsError("");
      } catch (e) {
        setThreadsError(apiErrorText(e));
      }
    };
    
    load();
    const tick = () => !document.hidden && load();
    const id = setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick); // al volver a la pestana, refresca ya
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [lang]);

  // Abrir hilo: historial + marcar leido. lenderCompanyId siempre explicito (el back lo exige con >1 empresa).
  useEffect(() => {
    if (!borrowerId || !lenderCompanyId) return;
    const qs = `?lenderCompanyId=${encodeURIComponent(lenderCompanyId)}`;
    setMessages([]);
    setSendError("");
    setNotAllowed(false);
    let lastId = ""; // solo re-render y re-marca leido si llego/salio un mensaje nuevo
    const load = () =>
      fetchLatestMessages(API_ROUTES.lenders.meMessageThread(borrowerId) + qs)
        .then(async (list) => {
          const newest = list[list.length - 1]?.id ?? "";
          if (newest === lastId) return;
          lastId = newest;
          setMessages(list);
          await api(API_ROUTES.lenders.meMessageThreadRead(borrowerId) + qs, { method: "POST" });
          window.dispatchEvent(new Event(MESSAGES_READ_EVENT));
          setThreads((ts) => ts && ts.map((th) => (threadKey(th) === selectedKey ? { ...th, unreadCount: 0 } : th)));
        })
        .catch((e) => {
          if (e instanceof ApiError && e.code === "THREAD_NOT_FOUND") {
            // Ignoramos el error 404 para las conversaciones nuevas (contactos elegibles sin mensajes)
            setMessages([]);
          } else {
            setSendError(apiErrorText(e));
          }
        });
    load();
    const tick = () => !document.hidden && load();
    const id = setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick); // al volver a la pestana, refresca ya
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [borrowerId, lenderCompanyId, selectedKey]);

  // Scroll automatico hacia abajo
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const body = text.trim();
    if (!body || !borrowerId || !lenderCompanyId) return;

    // Validacion de info de contacto
    if (/(\d[\s\-\.]?){7,}/.test(body) || /\S+@\S+\.\S+/.test(body)) {
      setSendError(m.blockedMsg);
      return;
    }

    setSendError("");
    try {
      const msg = await api<Message>(API_ROUTES.lenders.meMessages, {
        method: "POST",
        body: JSON.stringify({ borrowerProfileId: borrowerId, lenderCompanyId, body }),
      });
      setMessages((prev) => [...prev, msg]);
      setText("");
    } catch (e) {
      if (e instanceof ApiError && e.code === "MESSAGING_NOT_ALLOWED") setNotAllowed(true);
      else setSendError(apiErrorMessage(t.apiErrors, e));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-[16px] text-[20px] font-[800] tracking-[-0.3px] text-ink">
        {m.title}
      </div>
      <p className="mb-3 text-[13px] text-ink-3">{anonNote}</p>

      <div className="flex h-[calc(100vh-160px)] overflow-hidden rounded-[10px] border border-rule bg-surface">
        
        {/* SIDEBAR DE CONVERSACIONES */}
        <div className="flex w-[300px] shrink-0 flex-col border-r border-rule bg-surface hidden md:flex">
          <div className="border-b border-rule p-[16px_20px] text-[13px] font-[700] text-ink">
            {m.dealThreads}
          </div>
          <div className="flex-1 overflow-y-auto">
            {threadsError && <div className="p-[14px_20px] text-[12px] text-[#df1b41]">{threadsError}</div>}
            {threads?.length === 0 && <div className="p-[14px_20px] text-[12px] text-ink-3">{m.noThreads}</div>}
            {threads?.map((th) => {
              const active = threadKey(th) === selectedKey;
              return (
                <div
                  key={threadKey(th)}
                  onClick={() => setSelectedKey(threadKey(th))}
                  className={`cursor-pointer border-b border-rule border-l-[3px] p-[14px_20px] transition-colors hover:bg-[#f8f9ff] ${active ? "bg-accent-soft border-l-accent" : "border-l-transparent"}`}
                >
                  <div className="mb-[4px] flex items-center justify-between">
                    <div className="mb-[2px] text-[13px] font-[700] text-ink">{th.borrowerProfile?.user?.name ?? hiddenName}</div>
                    <div className="text-[11px] text-ink-3">{new Date(th.lastMessage.createdAt).toLocaleDateString()}</div>
                  </div>
                  <div className="flex items-center justify-between gap-[8px]">
                    <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[12px] text-ink-3">{th.lastMessage.body}</div>
                    {th.unreadCount > 0 && <div className="h-[8px] w-[8px] shrink-0 rounded-full bg-accent"></div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AREA DE CHAT */}
        <div className="flex flex-1 flex-col overflow-hidden">
          
          <div className="flex items-center justify-between border-b border-rule bg-surface p-[16px_24px]">
            <div className="flex flex-col">
              <div className="text-[15px] font-[800] text-ink">{[borrowerName, lenderCompanyId && companyNames[lenderCompanyId]].filter(Boolean).join(" · ")}</div>
            </div>
            <span className="rounded-[12px] bg-accent-soft p-[3px_10px] text-[11px] font-[700] text-accent hidden sm:inline-block">
              {m.activeThread}
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-[16px] overflow-y-auto p-[24px]">
            {messages.map((msg) => {
              const isMe = msg.senderRole === "LENDER";
              return (
                <div key={msg.id} className={`flex items-end gap-[10px] ${isMe ? "flex-row-reverse" : ""}`}>
                  <div className={`flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full text-[12px] font-[700] text-white ${isMe ? "bg-accent" : "bg-brand-dark"}`}>
                    {isMe ? "ME" : initials(borrowerName)}
                  </div>
                  <div className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                    <div className={`max-w-[420px] whitespace-pre-wrap rounded-[12px] p-[12px_16px] text-[13px] leading-[1.6] ${isMe ? "bg-accent text-white" : "bg-[#f0f4f8] text-ink"}`}>
                      {msg.body}
                    </div>
                    <div className={`mt-[4px] px-[4px] text-[11px] text-ink-3 ${isMe ? "text-right" : ""}`}>
                      {new Date(msg.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* ÁREA DE INPUT */}
          <div className="flex flex-col gap-[10px] border-t border-rule bg-surface p-[16px_24px]">
            {notAllowed ? (
              <div className="rounded-[8px] bg-[#f0f4f8] p-[12px_16px] text-[13px] text-ink-3">{m.notAllowed}</div>
            ) : (
            <>
            <div className="flex items-end gap-[10px]">
              <textarea 
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={m.inputPlaceholder}
                className="min-h-[44px] max-h-[120px] flex-1 resize-none rounded-[8px] border-[1.5px] border-rule p-[10px_14px] font-sans text-[14px] outline-none transition-colors focus:border-accent" 
                rows={1}
              />
              <button 
                onClick={handleSend}
                className="h-[44px] shrink-0 cursor-pointer rounded-[8px] border-none bg-accent p-[10px_18px] text-[13px] font-[700] text-white hover:opacity-90 transition-colors"
              >
                {m.send}
              </button>
            </div>
            </>
            )}
            {sendError && <div className="text-[12px] text-[#df1b41]">{sendError}</div>}
            <div className="flex items-center gap-[6px] text-[11px] text-ink-3">
              <span className="font-[600] text-crit">⚠️</span>
              <span>{m.warningNote}</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}