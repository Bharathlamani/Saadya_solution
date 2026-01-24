import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sessionId] = useState(() => `session-${Date.now()}-${Math.random().toString(36)}`);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        role: "assistant",
        content: "Hello! I'm here to help you with UPVC windows. How can I assist you today?"
      }]);
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        message: userMessage,
        session_id: sessionId
      });

      setMessages(prev => [...prev, {
        role: "assistant",
        content: response.data.response
      }]);
    } catch (error) {
      console.error("Chat error:", error);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <Button
          data-testid="chatbot-open-button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-black hover:bg-slate-800 shadow-xl btn-hover z-[9999]"
        >
          <MessageCircle size={24} />
        </Button>
      )}

      {isOpen && (
        <div
          data-testid="chatbot-window"
          className="fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-lg shadow-2xl flex flex-col border-2 border-blue-600 chat-bubble z-[9999]"
          style={{ maxWidth: "calc(100vw - 48px)" }}
        >
          <div className="bg-slate-900 text-white p-4 rounded-t-lg flex justify-between items-center">
            <div>
              <h3 className="font-semibold" data-testid="chatbot-title">Saadya Solution Assistant</h3>
              <p className="text-xs text-slate-300">Ask about our windows</p>
            </div>
            <Button
              data-testid="chatbot-close-button"
              onClick={() => setIsOpen(false)}
              variant="ghost"
              size="sm"
              className="text-white hover:bg-slate-800"
            >
              <X size={20} />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4" ref={scrollRef} data-testid="chatbot-messages">
            <div className="space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  data-testid={`chat-message-${msg.role}`}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${
                      msg.role === "user"
                        ? "bg-black text-white"
                        : "bg-slate-100 text-slate-900"
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start" data-testid="chat-loading">
                  <div className="bg-slate-100 text-slate-900 p-3 rounded-lg">
                    <p className="text-sm">Typing...</p>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-slate-200">
            <div className="flex gap-2">
              <Input
                data-testid="chatbot-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Type your message..."
                disabled={loading}
                className="border-2 border-blue-500 bg-white text-gray-900"
              />
              <Button
                data-testid="chatbot-send-button"
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                className="bg-slate-400 hover:bg-slate-500 text-white"
              >
                <Send size={20} />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
