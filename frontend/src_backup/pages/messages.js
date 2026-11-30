import { useState } from "react";

function Messages() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setMessages([...messages, message]);
    setMessage("");
  };

  return (
    <div className="card messages-card">
      <h1>Messages 💬</h1>
      <p>Demo chat interface</p>

      <div className="chat-area">
        {messages.map((msg, index) => (
          <div className="chat-message" key={index}>{msg}</div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="chat-form">
        <input value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..." />
        <button className="primary-btn">Send</button>
      </form>
    </div>
  );
}

export default Messages;