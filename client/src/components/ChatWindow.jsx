import { useEffect, useRef, useState } from "react";
import useChatStream from "../hooks/useChatStream";

export default function ChatWindow() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const { answer, streaming, error, send } = useChatStream();
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, answer]);

  const submit = async (event) => {
    event.preventDefault();
    const question = input.trim();
    if (!question || streaming) return;
    setMessages((current) => [...current, { role: "user", content: question }]);
    setInput("");
    const result = await send(question);
    setMessages((current) => [...current, {
      role: "assistant",
      content: result.error || result.answer || "No response received.",
      citations: result.citations,
      isError: Boolean(result.error),
    }]);
  };

  return (
    <section className="chat-card">
      <header className="chat-header">
        <div>
          <h2>Ask your documents</h2>
          <p>Answers are grounded in uploaded sources</p>
        </div>
        <span className={streaming ? "connection live" : "connection"}>{streaming ? "Generating" : "Ready"}</span>
      </header>

      <div className="messages" aria-live="polite">
        {!messages.length ? (
          <div className="welcome">
            <div className="welcome-icon">✦</div>
            <h3>What would you like to know?</h3>
            <p>Ask a question and I’ll search your uploaded documents.</p>
            <div className="suggestions">
              {["Summarize my documents", "What are the key topics?", "Find important details"].map((text) => (
                <button key={text} type="button" onClick={() => setInput(text)}>{text}</button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div className={`message ${message.role}`} key={index}>
              <div className="avatar">{message.role === "user" ? "Y" : "AI"}</div>
              <div className="bubble">
                <strong>{message.role === "user" ? "You" : "Assistant"}</strong>
                <p className={message.isError ? "assistant-error" : ""}>{message.content}</p>
              </div>
            </div>
          ))
        )}
        {streaming && (
          <div className="message assistant">
            <div className="avatar">AI</div>
            <div className="bubble">
              <strong>Assistant</strong>
              {answer ? <p>{answer}<span className="cursor" /></p> : <div className="typing"><i /><i /><i /></div>}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="chat-error" role="alert">{error}</p>}
      <form className="composer" onSubmit={submit}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about your documents…"
          disabled={streaming}
        />
        <button type="submit" disabled={!input.trim() || streaming} aria-label="Send message">
          {streaming ? <span className="button-spinner" /> : "↑"}
        </button>
      </form>

      <style jsx>{`
        .chat-card { height: 700px; min-height: 600px; display: grid; grid-template-rows: auto 1fr auto auto; background: white; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 12px 35px rgba(15,23,42,.05); }
        .chat-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 18px; border-bottom: 1px solid #eef2f7; }
        .chat-header h2 { margin: 0; font-size: 16px; } .chat-header p { margin: 3px 0 0; color: #64748b; font-size: 12px; }
        .connection { border-radius: 999px; background: #f1f5f9; color: #64748b; padding: 5px 9px; font-size: 11px; } .connection.live { background: #ede9fe; color: #6d28d9; }
        .messages { min-height: 0; overflow-y: auto; padding: 20px; }
        .welcome { max-width: 470px; height: 100%; margin: auto; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
        .welcome-icon { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 13px; background: #eeecff; color: #5b4cf0; font-size: 20px; }
        .welcome h3 { margin: 12px 0 5px; } .welcome p { margin: 0; color: #64748b; font-size: 13px; }
        .suggestions { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; margin-top: 16px; }
        .suggestions button { border: 1px solid #e2e8f0; background: white; border-radius: 999px; padding: 7px 10px; color: #475569; font-size: 12px; }
        .suggestions button:hover { border-color: #a5a0f5; color: #5b4cf0; }
        .message { display: flex; gap: 10px; margin-bottom: 18px; } .message.user { flex-direction: row-reverse; }
        .avatar { flex: 0 0 30px; height: 30px; display: grid; place-items: center; border-radius: 9px; background: #eef2f7; color: #475569; font-size: 10px; font-weight: 800; } .assistant .avatar { background: #eeecff; color: #5b4cf0; }
        .bubble { max-width: 78%; } .bubble strong { display: block; margin: 2px 0 5px; font-size: 12px; } .bubble p { white-space: pre-wrap; margin: 0; background: #f1f5f9; border-radius: 4px 12px 12px 12px; padding: 10px 12px; line-height: 1.55; font-size: 14px; }
        .user .bubble { text-align: right; } .user .bubble p { background: #5b4cf0; color: white; border-radius: 12px 4px 12px 12px; text-align: left; }
        .bubble p.assistant-error { background: #fee2e2; color: #991b1b; }
        .cursor { display:inline-block; width: 5px; height: 14px; margin-left: 3px; vertical-align: middle; background:#5b4cf0; animation: blink 1s steps(1) infinite; }
        .typing { display:flex; gap:4px; padding:12px; } .typing i { width:6px;height:6px;border-radius:50%;background:#94a3b8;animation:bounce .8s infinite alternate;} .typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}
        .chat-error { margin: 0 14px 8px; color: #b91c1c; font-size: 12px; }
        .composer { display:flex; gap:8px; margin:0 14px 14px; border:1px solid #dbe3ef; border-radius:12px; padding:6px; background:white; } .composer:focus-within { border-color:#8b82f6; box-shadow:0 0 0 3px #eeecff; }
        .composer input { flex:1; min-width:0; border:0; outline:0; padding:8px 9px; background:transparent; } .composer button { width:38px;height:38px;border:0;border-radius:9px;background:#5b4cf0;color:white;font-size:20px; } .composer button:disabled { background:#cbd5e1;cursor:not-allowed; }
        .button-spinner { display:block;width:16px;height:16px;margin:auto;border:2px solid #ffffff55;border-top-color:white;border-radius:50%;animation:spin .8s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } } @keyframes blink { 50%{opacity:0} } @keyframes bounce { to { transform:translateY(-4px); } }
        @media (max-width:820px) { .chat-card { height:620px; } .bubble { max-width:85%; } }
      `}</style>
    </section>
  );
}
