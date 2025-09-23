"use client";
import React, { useState, useRef, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowUp, Copy, Edit2 } from "lucide-react";

export default function ChatbotLayout() {
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const scrollAreaRef = useRef(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]"
      );
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  const handleSubmit = async () => {
    if (inputValue.trim() && !isLoading) {
      const userMessage = {
        id: new Date(),
        type: "user",
        content: inputValue,
        timestamp: new Date(),
      };
      const newMessages = [...messages, userMessage];
      setMessages(newMessages);
      setInputValue("");
      setIsLoading(true);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: newMessages.map((msg) => ({
              role: msg.type === "user" ? "user" : "assistant",
              content: msg.content,
            })),
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const assistantMessage = {
            id: new Date(),
            type: "assistant",
            content: data.content,
            timestamp: new Date(),
            toolsUsed: data.toolsUsed || [],
          };
          setMessages([...newMessages, assistantMessage]);
        } else {
          throw new Error("Failed to get response");
        }
      } catch (error) {
        console.error("Error:", error);
        const errorMessage = {
          id: new Date(),
          type: "assistant",
          content: "Sorry, I encountered an error connecting to the server.",
          timestamp: new Date(),
        };
        setMessages([...newMessages, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    console.log("Content copied to clipboard");
  };

  const handleEdit = (messageId: string) => {
    console.log(`Edit for message ${messageId}`);
  };

  const formatTime = (timestamp: any) => {
    return timestamp.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900">
      {/* Header */}
      {messages.length === 0 && (
        <div className="flex-shrink-0 flex items-center justify-center pt-20">
          <h1 className="text-white text-4xl font-medium">
            What can I help with?
          </h1>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea ref={scrollAreaRef} className="h-full">
          <div className="px-4 py-6">
            <div className="max-w-4xl mx-auto space-y-6">
              {messages.map((message) => (
                <div key={message.id} className="group">
                  <div
                    className={`flex gap-4 ${
                      message.type === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`flex flex-col max-w-[80%] ${
                        message.type === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`rounded-2xl px-4 py-3 ${
                          message.type === "user"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-800 text-gray-100 border border-gray-700"
                        }`}
                      >
                        <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm leading-relaxed">
                          {message.content}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                        <span>{formatTime(message.timestamp)}</span>
                        {message.type === "assistant" ? (
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCopy(message.content)}
                              className="h-6 px-2 hover:bg-gray-700"
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCopy(message.content)}
                              className="h-6 px-2 hover:bg-gray-700"
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(message.id)}
                              className="h-6 px-2 hover:bg-gray-700"
                            >
                              <Edit2 className="w-3 h-3" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gray-800 rounded-3xl border border-gray-700 p-4">
            <div className="flex-col gap-3">
              <div className="flex-1">
                <Textarea
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    e.target.style.height = "auto";
                    e.target.style.height =
                      Math.min(e.target.scrollHeight, 120) + "px";
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything"
                  className="flex-1 bg-transparent text-white placeholder-gray-500 border-none outline-none resize-none min-h-[40px] max-h-[120px] focus-visible:ring-0 focus-visible:ring-offset-0"
                  rows={1}
                />
              </div>
              <div className="flex justify-between m-2 gap-3">
                <Button
                  size="sm"
                  onClick={handleSubmit}
                  disabled={!inputValue.trim() || isLoading}
                  className="p-2 bg-gray-600 hover:bg-gray-500 rounded-full transition-colors disabled:bg-gray-700 disabled:opacity-50 flex-shrink-0 mt-1"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <ArrowUp className="w-5 h-5 text-white" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
