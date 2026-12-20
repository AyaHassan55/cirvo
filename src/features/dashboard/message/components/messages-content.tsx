
"use client";

import { useState } from "react";

import { MOCK_CONVERSATIONS, MOCK_MESSAGES } from "../data/messages-data";
import type { ChatMessage } from "../types";

import { ConversationsSidebar } from "./conversations-sidebar";
import { ChatHeader } from "./chat-header";
import { ChatMessages } from "./chat-messages";
import { MessageComposer } from "./message-composer";

export function MessagesContent() {
    const [activeConversationId, setActiveConversationId] =
        useState("general");

    const [messages, setMessages] = useState(MOCK_MESSAGES);

    const activeConversation = MOCK_CONVERSATIONS.find(
        (conversation) => conversation.id === activeConversationId,
    );

    function handleSendMessage(text: string) {
        const newMessage: ChatMessage = {
            id: `message-${Date.now()}`,
            sender: "You",
            initials: "Y",
            time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            }),
            text,
            isOwn: true,
        };

        setMessages((currentMessages) => ({
            ...currentMessages,
            [activeConversationId]: [
                ...(currentMessages[activeConversationId] ?? []),
                newMessage,
            ],
        }));
    }

    if (!activeConversation) return null;

    return (
        <section className="flex min-h-[430px] flex-col overflow-hidden rounded-[14px] border border-gray-200 bg-card md:h-[460px] md:flex-row">
            <ConversationsSidebar
                conversations={MOCK_CONVERSATIONS}
                activeConversationId={activeConversationId}
                onConversationChange={setActiveConversationId}
            />

            <div className="flex min-h-[340px] min-w-0 flex-1 flex-col">
                <ChatHeader conversation={activeConversation} />

                <ChatMessages
                    messages={messages[activeConversationId] ?? []}
                />

                <MessageComposer onSend={handleSendMessage} />
            </div>
        </section>
    );
}
