import type { Conversation, Message, Role } from '../types';

export const MESSAGE_MAX = 1000;

export function unreadCount(conversation: Conversation, messages: Message[], role: Role): number {
  const readAt = (role === 'student' ? conversation.studentReadAt : conversation.employerReadAt) ?? '';
  return messages.filter((m) => m.conversationId === conversation.id && m.senderRole !== role && m.createdAt > readAt).length;
}

export const totalUnread = (conversations: Conversation[], messages: Message[], role: Role): number =>
  conversations.reduce((total, c) => total + unreadCount(c, messages, role), 0);
