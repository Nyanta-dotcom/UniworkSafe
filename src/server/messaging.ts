import { analyzeText } from '../data/scamDetector';
import { newId } from '../lib/format';
import { MESSAGE_MAX } from '../lib/messages';
import type { Conversation, Message } from '../types';
import { BOTH, STUDENT, done, fail, ok, ownApplication, type Commands, type Context } from './core';

/** Cuộc trò chuyện mà tài khoản đang đăng nhập là một bên. */
function ownConversation({ db, account }: Context, id: string): Conversation | undefined {
  return db.conversations.find(
    (c) => c.id === id && (account.role === 'student' ? c.studentId : c.employerId) === account.profileId,
  );
}

const markRead = (conversation: Conversation, role: string, at: string) => {
  if (role === 'student') conversation.studentReadAt = at;
  else conversation.employerReadAt = at;
};

export const messagingCommands: Commands<
  'openConversation' | 'sendMessage' | 'markConversationRead' | 'setConversationBlocked' | 'reportConversation'
> = {
  // Chỉ mở được khi đã có bài ứng tuyển giữa hai bên: không ai nhắn "lạnh" được.
  openConversation: {
    roles: BOTH,
    run: (ctx, { applicationId }) => {
      const { db, account } = ctx;
      const application =
        account.role === 'student'
          ? db.applications.find((a) => a.id === applicationId && a.studentId === account.profileId)
          : ownApplication(ctx, applicationId);
      const job = application && db.jobs.find((j) => j.id === application.jobId);
      if (!application || !job) return fail('APPLICATION_NOT_FOUND');
      // Một cuộc trò chuyện cho mỗi cặp sinh viên - bài ứng tuyển.
      const existing = db.conversations.find((c) => c.applicationId === application.id);
      if (existing) return ok(existing);
      const now = new Date().toISOString();
      const conversation: Conversation = {
        id: newId('conv'),
        applicationId: application.id,
        studentId: application.studentId,
        employerId: job.employerId,
        createdAt: now,
        lastMessageAt: now,
      };
      db.conversations.push(conversation);
      return ok(conversation);
    },
  },

  sendMessage: {
    roles: BOTH,
    run: (ctx, { conversationId, body }) => {
      const conversation = ownConversation(ctx, conversationId);
      if (!conversation) return fail('CONVERSATION_NOT_FOUND');
      if (conversation.blockedBy) return fail('CONVERSATION_BLOCKED');
      const text = body.trim();
      if (!text || text.length > MESSAGE_MAX) return fail('MESSAGE_INVALID');

      const scan = analyzeText(text, ctx.db.blacklist);
      // Trong tin nhắn riêng, thiếu địa chỉ là bình thường nên không tính.
      const matches = scan.matches.filter((m) => m.ruleId !== 'noAddress');
      const score = matches.reduce((total, m) => total + m.weight, 0);
      // Một dấu hiệu nặng (đòi cọc, giữ giấy tờ, nạp tiền...) đã đủ cảnh báo mạnh.
      const severe = matches.some((m) => m.weight >= 30);
      const message: Message = {
        id: newId('msg'),
        conversationId,
        senderRole: ctx.account.role,
        body: text,
        createdAt: new Date().toISOString(),
        risk: severe || score > 60 ? 'danger' : score >= 15 ? 'warning' : 'safe',
        riskLabels: score >= 15 ? matches.map((m) => m.label) : [],
      };
      ctx.db.messages.push(message);
      conversation.lastMessageAt = message.createdAt;
      markRead(conversation, ctx.account.role, message.createdAt);
      return ok(message);
    },
  },

  markConversationRead: {
    roles: BOTH,
    run: (ctx, { conversationId }) => {
      const conversation = ownConversation(ctx, conversationId);
      if (!conversation) return fail('CONVERSATION_NOT_FOUND');
      markRead(conversation, ctx.account.role, new Date().toISOString());
      return done;
    },
  },

  setConversationBlocked: {
    roles: BOTH,
    run: (ctx, { conversationId, blocked }) => {
      const conversation = ownConversation(ctx, conversationId);
      if (!conversation) return fail('CONVERSATION_NOT_FOUND');
      // Chỉ bên đã chặn mới được bỏ chặn.
      if (conversation.blockedBy && conversation.blockedBy !== ctx.account.role) return fail('CONVERSATION_BLOCKED');
      if (blocked) conversation.blockedBy = ctx.account.role;
      else delete conversation.blockedBy;
      return done;
    },
  },

  reportConversation: {
    roles: STUDENT,
    run: (ctx, { conversationId }) => {
      const conversation = ownConversation(ctx, conversationId);
      if (!conversation) return fail('CONVERSATION_NOT_FOUND');
      conversation.blockedBy = 'student';
      conversation.reportedBy = 'student';
      return done;
    },
  },
};
