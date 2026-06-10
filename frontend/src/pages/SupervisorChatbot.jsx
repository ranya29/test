import { useState, useRef, useEffect } from "react";
import { AdminLayout } from "../components/layout/AdminLayout";
import { Send, Bot, User, Loader2, AlertCircle, Trash2, MessageSquare, Mic, Square } from "lucide-react";
import api from "../services/api";
import axios from "axios";
import { useTheme } from "../contexts/ThemeContext";
import logoClair from "../assets/clairmode_chatbot.png";
import logoDark from "../assets/darkmode_chatbot.png";

// ── Message bubble ──────────────────────────────────────────────────────────
const MessageBubble = ({ msg }) => {
  const isUser = msg.role === "user";

  return (
    <div className={`flex flex-col gap-2 ${isUser ? "items-end" : "items-start"} w-full`}>
      <div className={`flex items-end gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} w-full`}>
        {/* Avatar */}
        <div
          className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
            ${isUser
              ? "bg-[#1F3A5F] dark:bg-primary-600 text-white"
              : "bg-[#E8F0F7] dark:bg-space-700 text-[#5E81A2] dark:text-slate-300"
            }`}
        >
          {isUser ? <User size={14} /> : <Bot size={14} />}
        </div>

        {/* Bubble */}
        <div
          className={`max-w-[72%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
            ${isUser
              ? "bg-[#1F3A5F] dark:bg-primary-600 text-white rounded-br-sm"
              : "bg-white dark:bg-space-800 text-[#1F3A5F] dark:text-slate-200 border border-[#E8F0F7] dark:border-space-700 rounded-bl-sm shadow-sm"
            }`}
        >
          {msg.content}
        </div>
      </div>

    </div>
  );
};

// ── Typing indicator ─────────────────────────────────────────────────────────
const TypingIndicator = () => (
  <div className="flex items-end gap-3">
    <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-[#E8F0F7] dark:bg-space-700 text-[#5E81A2] dark:text-slate-300">
      <Bot size={14} />
    </div>
    <div className="bg-white dark:bg-space-800 border border-[#E8F0F7] dark:border-space-700 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-[#5FA8D3] dark:bg-primary-400 animate-bounce" style={{ animationDelay: "0ms" }} />
        <span className="w-2 h-2 rounded-full bg-[#5FA8D3] dark:bg-primary-400 animate-bounce" style={{ animationDelay: "150ms" }} />
        <span className="w-2 h-2 rounded-full bg-[#5FA8D3] dark:bg-primary-400 animate-bounce" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  </div>
);

// ── Empty state ──────────────────────────────────────────────────────────────
const EmptyState = () => {
  const { theme } = useTheme();
  const isDark = theme === "sombre";

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 py-16 select-none">
        <div className="w-40 h-40 flex items-center justify-center">
          <img
            src={isDark ? logoDark : logoClair}
            alt="MIC CommandVision"
            className="h-full w-auto object-contain drop-shadow-xl transition-all duration-300"
          />
        </div>
      <div className="text-center space-y-2">
        <h3 className="text-xl font-bold text-[#1F3A5F] dark:text-white">MIC CommandVision</h3>
        <p className="text-sm text-[#5E81A2] dark:text-slate-400 max-w-sm leading-relaxed">
          Maîtrisez l’encours de vos commandes grâce à une vision claire, précise et en temps réel
        </p>
      </div>
    </div>
  );
};

// ── Main component ───────────────────────────────────────────────────────────
function SupervisorChatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [useMemory, setUseMemory] = useState(true);
  const [models, setModels] = useState([]); // Liste des modèles installés
  const [selectedModel, setSelectedModel] = useState("qwen2.5:3b"); // Modèle choisi
  const [historyVisible, setHistoryVisible] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const abortControllerRef = useRef(null);

  // States pour la transcription vocale
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const loadSessions = () => {
    const savedSessions = localStorage.getItem("chat_sessions");
    if (!savedSessions) return;

    try {
      setSessions(JSON.parse(savedSessions));
    } catch (e) {
      console.error("Impossible de charger l'historique des chats", e);
    }
  };

  const persistSessions = (nextSessions) => {
    localStorage.setItem("chat_sessions", JSON.stringify(nextSessions));
    setSessions(nextSessions);
  };

  const buildTitleFromMessages = (messageList) => {
    const firstUserMessage = messageList.find((msg) => msg.role === "user");
    if (!firstUserMessage) return `Conversation ${new Date().toLocaleString()}`;
    const title = firstUserMessage.content.trim().slice(0, 50);
    return title.length < 50 ? title : `${title}...`;
  };

  const saveCurrentSession = (messageList, sessionId = null) => {
    if (!messageList || messageList.length === 0) return;

    const nextSession = {
      id: sessionId || Date.now().toString(),
      title: buildTitleFromMessages(messageList),
      messages: messageList,
      updatedAt: new Date().toISOString(),
    };

    const updatedSessions = [
      nextSession,
      ...sessions.filter((session) => session.id !== nextSession.id),
    ].slice(0, 20);

    persistSessions(updatedSessions);
    setActiveSessionId(nextSession.id);
  };

  const ensureActiveSession = (messageList) => {
    if (!messageList || messageList.length === 0 || activeSessionId) return;

    const existing = sessions.find((session) =>
      JSON.stringify(session.messages) === JSON.stringify(messageList)
    );

    if (existing) {
      setActiveSessionId(existing.id);
      return;
    }

    saveCurrentSession(messageList);
  };

  const loadSession = (sessionId) => {
    const session = sessions.find((item) => item.id === sessionId);
    if (!session) return;

    setMessages(session.messages);
    setActiveSessionId(session.id);
    if (window.innerWidth < 768) {
      setHistoryVisible(false);
    }
    setError("");
  };

  const deleteSession = (sessionId, e) => {
    e.stopPropagation();
    const nextSessions = sessions.filter((session) => session.id !== sessionId);
    persistSessions(nextSessions);

    if (activeSessionId === sessionId) {
      setMessages([]);
      setActiveSessionId(null);
      localStorage.removeItem("chat_messages");
    }
  };

  // Load initial data
  useEffect(() => {
    const savedMessages = localStorage.getItem("chat_messages");
    const savedMemorySetting = localStorage.getItem("chat_memory_enabled");
    const savedModel = localStorage.getItem("chat_selected_model");
    
    if (savedMessages) {
      try { setMessages(JSON.parse(savedMessages)); } catch (e) {}
    }
    if (savedMemorySetting !== null) {
      setUseMemory(savedMemorySetting === "true");
    }
    if (savedModel) {
      setSelectedModel(savedModel);
    }

    loadSessions();
    // Récupérer les modèles depuis le backend
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      const res = await api.get("/models", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      if (res.data.models && res.data.models.length > 0) {
        setModels(res.data.models);
        // Si le modèle par défaut n'est pas dans la liste, on prend le premier dispo
        if (!res.data.models.includes(selectedModel)) {
          setSelectedModel(res.data.models[0]);
        }
      }
    } catch (err) {
      console.error("Erreur lors de la récupération des modèles", err);
      setModels(["qwen2.5:3b"]); // Fallback
    }
  };

  // Save settings
  useEffect(() => {
    localStorage.setItem("chat_messages", JSON.stringify(messages));
    localStorage.setItem("chat_memory_enabled", useMemory);
    localStorage.setItem("chat_selected_model", selectedModel);
  }, [messages, useMemory, selectedModel]);

  // Ensure loaded or ongoing messages are stored as a session
  useEffect(() => {
    if (messages.length === 0 || activeSessionId) return;
    ensureActiveSession(messages);
  }, [messages, sessions, activeSessionId]);

  // Update active session when les messages changent
  useEffect(() => {
    if (!activeSessionId) return;

    const nextSessions = sessions.map((session) =>
      session.id === activeSessionId
        ? { ...session, messages, updatedAt: new Date().toISOString() }
        : session
    );

    if (JSON.stringify(nextSessions) !== JSON.stringify(sessions)) {
      localStorage.setItem("chat_sessions", JSON.stringify(nextSessions));
      setSessions(nextSessions);
    }
  }, [messages, activeSessionId, sessions]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Nettoyage de l'enregistrement à la fermeture du composant
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      let mimeType = "audio/webm";
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = "audio/ogg";
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = "audio/mp4";
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = ""; // fallback
      }

      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || "audio/webm",
        });

        // Arrêter toutes les pistes audio du micro pour libérer le micro
        stream.getTracks().forEach((track) => track.stop());

        await sendAudioForTranscription(audioBlob);
      };

      mediaRecorder.start(250);
      setIsRecording(true);
      setError("");
    } catch (err) {
      console.error("Erreur d'accès au micro :", err);
      setError("Impossible d'accéder au micro. Veuillez accorder la permission dans votre navigateur.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendAudioForTranscription = async (audioBlob) => {
    setIsTranscribing(true);
    setError("");

    try {
      const formData = new FormData();
      // Déterminer l'extension du fichier temporaire à partir du mimeType
      const mimeType = mediaRecorderRef.current?.mimeType || "audio/webm";
      const extension = mimeType.split("/")[1]?.split(";")[0] || "webm";

      formData.append("file", audioBlob, `recording.${extension}`);

      const res = await api.post("/transcribe", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data && res.data.success) {
        if (res.data.text && res.data.text.trim()) {
          setInput(res.data.text);
        } else {
          setError("Aucune parole n'a été détectée dans l'enregistrement.");
        }
      } else {
        setError(res.data?.error || "Une erreur est survenue lors de la transcription.");
      }
    } catch (err) {
      console.error("Erreur de transcription :", err);
      const errMsg = err.response?.data?.error || "Erreur de communication avec le serveur de transcription.";
      setError(errMsg);
    } finally {
      setIsTranscribing(false);
    }
  };

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;

    setInput("");
    setError("");

    const currentMessages = [...messages, { role: "user", content: userText }];
    ensureActiveSession(currentMessages);
    setMessages(currentMessages);
    setLoading(true);

    const messagesToSend = useMemory ? currentMessages : [{ role: "user", content: userText }];

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      setMessages([...currentMessages, { role: "assistant", content: "" }]);

      const response = await fetch("http://127.0.0.1:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          messages: messagesToSend,
          use_memory: useMemory,
          model: selectedModel
        }),
        signal: controller.signal
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (!response.ok) {
        let errMsg = "Erreur de connexion au serveur.";
        try {
          const errorData = await response.json();
          errMsg = errorData.error || errMsg;
        } catch (e) {}
        throw new Error(errMsg);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let done = false;
      let assistantMessageContent = "";
      let buffer = "";

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6);
              if (!dataStr.trim()) continue;
              try {
                const data = JSON.parse(dataStr);
                if (data.type === "chunk") {
                  assistantMessageContent += data.content;
                  setMessages((prev) => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = {
                      ...newMessages[newMessages.length - 1],
                      content: assistantMessageContent
                    };
                    return newMessages;
                  });
                } else if (data.type === "error") {
                  throw new Error(data.error);
                }
              } catch (e) {
                if (e.message !== "Unexpected end of JSON input" && !e.message.includes("JSON")) {
                   console.error("Parse error", e, dataStr);
                }
              }
            }
          }
        }
      }
    } catch (err) {
      if (err.name === "AbortError" || axios.isCancel(err) || err.message === "canceled") {
        setError("");
      } else {
        const errMsg = err.message || "Erreur de connexion au serveur.";
        setError(errMsg);
        
        setMessages((prev) => {
          const lastMsg = prev[prev.length - 1];
          if (lastMsg && lastMsg.role === "assistant" && !lastMsg.content) {
            return currentMessages;
          }
          return prev;
        });
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
      inputRef.current?.focus();
    }
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
  };

  const clearConversation = () => {
    if (messages.length > 0) {
      saveCurrentSession(messages, activeSessionId);
    }

    setMessages([]);
    setActiveSessionId(null);
    if (window.innerWidth < 768) {
      setHistoryVisible(false);
    }
    localStorage.removeItem("chat_messages");
    setError("");
    inputRef.current?.focus();
  };

  const chatProps = {
    useMemory,
    setUseMemory,
    selectedModel,
    setSelectedModel,
    models,
    historyVisible,
    setHistoryVisible,
    clearConversation,
  };

  return (
    <AdminLayout title="Assistant IA" chatProps={chatProps}>
      <div className="flex flex-col h-[calc(100vh-5rem)] -mt-6 -mx-6 lg:-mx-12">
        {/* ── Chat container ── */}
        <div className="flex-1 flex flex-row mx-6 lg:mx-12 mb-6 bg-white dark:bg-space-900 border border-[#E8F0F7] dark:border-space-700 overflow-hidden rounded-3xl shadow-sm dark:shadow-none">
          {/* History Sidebar Panel */}
          <div
            className={`
              absolute inset-y-0 left-0 z-30 bg-white dark:bg-space-900 flex flex-col overflow-hidden shadow-2xl transition-all duration-300 shrink-0
              md:static md:z-0 md:shadow-none md:h-full md:border-r md:border-[#E8F0F7] md:dark:border-space-700
              ${historyVisible 
                ? "translate-x-0 w-80 border-r border-[#E8F0F7] dark:border-space-700 opacity-100 pointer-events-auto" 
                : "-translate-x-full md:translate-x-0 w-0 md:w-0 border-r-0 opacity-0 md:opacity-0 pointer-events-none"
              }
            `}
          >
            <div className="w-80 flex flex-col h-full shrink-0">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8F0F7] dark:border-space-700 shrink-0">
                <div>
                  <h3 className="text-sm font-semibold text-[#1F3A5F] dark:text-white">Historique des chats</h3>
                  <p className="text-xs text-[#8BA4B8] dark:text-slate-400">{sessions.length} conversation(s)</p>
                </div>
                <button
                  type="button"
                  onClick={() => setHistoryVisible(false)}
                  className="text-xs font-semibold text-[#5E81A2] hover:text-[#1F3A5F] dark:text-slate-400 dark:hover:text-white px-2.5 py-1 rounded-lg hover:bg-[#F4F8FB] dark:hover:bg-space-800 transition"
                >
                  Fermer
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
                {sessions.length === 0 ? (
                  <div className="p-4 text-center text-sm text-[#8BA4B8] dark:text-slate-500">Aucun historique pour le moment.</div>
                ) : (
                  sessions.map((session) => {
                    const isActive = session.id === activeSessionId;
                    return (
                      <div
                        key={session.id}
                        className={`group relative flex items-center w-full rounded-xl transition-all duration-150 ${
                          isActive
                            ? "bg-[#1F3A5F]/10 dark:bg-primary-600/20 text-[#1F3A5F] dark:text-primary-400"
                            : "hover:bg-[#F4F8FB] dark:hover:bg-space-800 text-[#5E81A2] dark:text-slate-300"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => loadSession(session.id)}
                          className="flex-1 flex items-start gap-2.5 text-left px-3 py-3 pr-10 overflow-hidden"
                        >
                          <MessageSquare size={14} className="mt-1 shrink-0 opacity-70" />
                          <div className="flex-1 overflow-hidden">
                            <div className="text-sm font-medium truncate pr-2">
                              {session.title}
                            </div>
                            <div className="mt-0.5 text-[10px] text-[#8BA4B8] dark:text-slate-500">
                              {new Date(session.updatedAt).toLocaleString()}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => deleteSession(session.id, e)}
                          className="absolute right-2 p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-150"
                          title="Supprimer la conversation"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F4F8FB] dark:bg-space-900/50 relative">
            {/* Messages area */}
            <div
              className="flex-1 overflow-y-auto px-6 py-6 space-y-4 scroll-smooth"
            >

              {messages.length === 0 ? (
                <EmptyState />
              ) : (
                messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)
              )}
              {loading && <TypingIndicator />}
              <div ref={bottomRef} />
            </div>

            {/* Error bar */}
            {error && (
              <div className="mx-6 mb-3 flex items-center gap-3 px-4 py-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-xl text-sm text-rose-600 dark:text-rose-400">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Input bar */}
            <div className="shrink-0 px-4 py-4 border-t border-[#E8F0F7] dark:border-space-700 bg-white dark:bg-space-800">
              <form
                onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                className="flex items-center gap-3"
              >
                {/* Bouton micro */}
                <button
                  type="button"
                  disabled={isTranscribing}
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`shrink-0 w-11 h-11 flex items-center justify-center rounded-2xl border transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm
                    ${isRecording
                      ? "bg-rose-500 border-rose-500 text-white animate-pulse"
                      : isTranscribing
                        ? "bg-amber-100 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800 text-amber-600 dark:text-amber-400"
                        : "bg-slate-50 border-slate-200 dark:bg-space-800 dark:border-space-700 text-[#5E81A2] dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-space-700 hover:text-[#1F3A5F] dark:hover:text-white"
                    }`}
                  title={isRecording ? "Arrêter l'enregistrement" : isTranscribing ? "Transcription en cours..." : "Enregistrer un message vocal"}
                >
                  {isTranscribing ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : isRecording ? (
                    <Square size={16} fill="currentColor" />
                  ) : (
                    <Mic size={18} />
                  )}
                </button>

                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    isRecording 
                      ? "Enregistrement en cours... Parlez maintenant." 
                      : isTranscribing 
                        ? "Transcription en cours..." 
                        : "Posez votre question…"
                  }
                  disabled={isRecording || isTranscribing}
                  className="flex-1 px-5 py-3 rounded-2xl border border-[#DCE7F0] dark:border-space-700 bg-[#F8FBFD] dark:bg-space-900 text-[#1F3A5F] dark:text-slate-200 placeholder:text-[#A5B9C9] dark:placeholder:text-slate-600 outline-none focus:border-[#5FA8D3] dark:focus:border-primary-500 focus:ring-2 focus:ring-[#5FA8D3]/10 dark:focus:ring-primary-500/10 transition-all duration-200 text-sm disabled:opacity-60"
                />
                {loading ? (
                  <button
                    type="button"
                    onClick={stopGeneration}
                    className="shrink-0 w-11 h-11 flex items-center justify-center rounded-full border border-slate-200 dark:border-space-700 bg-slate-100 dark:bg-space-800 hover:bg-slate-200 dark:hover:bg-space-700 text-slate-800 dark:text-white transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
                    title="Arrêter la génération"
                  >
                    <div className="w-3.5 h-3.5 bg-slate-800 dark:bg-slate-200 rounded-[2px]" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim() || isRecording || isTranscribing}
                    className="shrink-0 w-11 h-11 flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#1F3A5F] to-[#3E6F97] dark:from-primary-600 dark:to-primary-400 text-white shadow-lg shadow-[#1F3A5F]/20 dark:shadow-primary-600/20 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                  >
                    <Send size={18} />
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default SupervisorChatbot;