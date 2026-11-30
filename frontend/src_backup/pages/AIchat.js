import { useState } from "react";
import { Sparkles } from "lucide-react";

function AIChat() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: question },
      {
        role: "assistant",
        text: "Hello! InstaAI Assistant is currently in demo mode. Connect an AI API through the backend to get real AI responses.",
      },
    ]);

    setQuestion("");
  };

  return (
    <div className="card ai-chat">
      <h1><Sparkles /> InstaAI Assistant</h1>
      <p>Ask questions and explore AI features.</p>

      <div className="ai-messages">
        {messages.map((msg, index) => (
          <div className={`ai-message ${msg.role}`} key={index}>
            <b>{msg.role === "user" ? "You" : "InstaAI"}</b>
            <p>{msg.text}</p>
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="chat-form">
        <input value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask InstaAI anything..." />
        <button className="primary-btn">Send</button>
      </form>
    </div>
  );
}

export default AIChat;