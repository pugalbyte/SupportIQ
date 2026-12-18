
"use client";

import { useState } from "react";
import { Bot, Send, User, Sparkles } from "lucide-react";

const initialMessages = [
  {
    role: "bot",
    text: "Hello! Welcome to SupportIQ AI Assistant. How can I help you today?",
  },
];

function getReply(message) {
  const text = message.toLowerCase();

  if (text.includes("payment") || text.includes("money")) {
    return "For payment issues, please check your transaction status and payment method. You can also create a Payment Support Ticket.";
  }

  if (text.includes("login") || text.includes("password")) {
    return "For login issues, check your email and password. Try resetting your password if you cannot access your account.";
  }

  if (text.includes("refund")) {
    return "Refund requests are usually handled by the support team. Please create a Refund Ticket with your transaction details.";
  }

  if (text.includes("ticket") || text.includes("status")) {
    return "You can visit the Tickets section to check and manage your support tickets.";
  }

  if (text.includes("hello") || text.includes("hi")) {
    return "Hello! How can I assist you today?";
  }

  return "Thank you for contacting SupportIQ. Please provide more details about your issue, or create a support ticket for further assistance.";
}

export default function AssistantPage() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");

  function sendMessage(e) {
    e.preventDefault();

    if (!input.trim()) return;

    const userMessage = input.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", text: userMessage },
      { role: "bot", text: getReply(userMessage) },
    ]);

    setInput("");
  }

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col rounded-2xl border bg-white">
      <div className="flex items-center gap-3 border-b p-5">
        <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
          <Bot size={25} />
        </div>
        <div>
          <h1 className="text-xl font-bold">AI Assistant</h1>
          <p className="text-sm text-green-600">SupportIQ Assistant</p>
        </div>
        <Sparkles className="ml-auto text-blue-500" />
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50 p-5">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex items-start gap-3 ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.role === "bot" && (
              <div className="rounded-full bg-blue-100 p-2 text-blue-600">
                <Bot size={18} />
              </div>
            )}

            <div
              className={`max-w-[80%] rounded-2xl p-4 text-sm leading-6 ${
                message.role === "user"
                  ? "bg-blue-600 text-white"
                  : "border bg-white text-slate-700"
              }`}
            >
              {message.text}
            </div>

            {message.role === "user" && (
              <div className="rounded-full bg-slate-200 p-2 text-slate-600">
                <User size={18} />
              </div>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="flex gap-3 border-t p-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="min-w-0 flex-1 rounded-xl border p-3 outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          className="rounded-xl bg-blue-600 px-5 text-white hover:bg-blue-700"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}
