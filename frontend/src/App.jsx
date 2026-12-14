import { useEffect, useRef, useState } from "react";

function App() {
  const [username, setUsername] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const wsRef = useRef(null);
  const bottomRef = useRef(null);


  useEffect(() => {
    if (!username) return;

    const ws = new WebSocket(`ws://localhost:8000/ws/${encodeURIComponent(username)}`);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      setMessages((prev) => [...prev, msg]);
    };

    return () => ws.close();
  }, [username]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleLogin(e) {
    e.preventDefault();
    if (nameInput.trim()) setUsername(nameInput.trim());
  }

  function handleSend(e) {
    e.preventDefault();
    const ws = wsRef.current;
    if (!text.trim() || !ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ text }));
    setText("");
  }

  if (!username) {
    return (
      <div className="login">
        <h2>Вход в чат</h2>
        <form onSubmit={handleLogin}>
          <input
            placeholder="Ваше имя"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
          />
          <button type="submit">Войти</button>
        </form>
      </div>
    );
  }

  return (
    <div className="chat">
      <h2>Чат — {username}</h2>

      <div className="messages">
        {messages.map((m, i) =>
          m.type === "system" ? (
            <div key={i} className="system">
              {m.text}
            </div>
          ) : (
            <div key={i} className={m.username === username ? "msg mine" : "msg"}>
              <b>{m.username}</b> <span className="time">{m.timestamp}</span>
              <div>{m.text}</div>
            </div>
          )
        )}
        <div ref={bottomRef} />
      </div>

      <form className="send" onSubmit={handleSend}>
        <input
          placeholder="Сообщение..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">Отправить</button>
      </form>
    </div>
  );
}

export default App;
