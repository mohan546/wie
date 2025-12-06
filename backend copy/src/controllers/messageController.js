import Message from '../models/Message.js';
import User from '../models/User.js';
import { notifyNewMessage } from '../utils/notificationUtils.js';
import { emitToUser } from '../config/socket.js';

// Helper function to generate conversation ID
const getConversationId = (user1Id, user2Id) => {
  const ids = [user1Id.toString(), user2Id.toString()].sort();
  return `${ids[0]}_${ids[1]}`;
};

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { recipient, content, messageType, metadata } = req.body;

    if (!recipient || !content) {
      return res.status(400).json({
        success: false,
        message: 'Recipient and content are required'
      });
    }

    const conversationId = getConversationId(req.user._id, recipient);

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      recipient,
      content,
      messageType: messageType || 'text',
      metadata: metadata || {}
    });

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'username email role')
      .populate('recipient', 'username email role');

    // Send real-time message notification
    try {
      await notifyNewMessage(message, req.user, recipient);
      
      // Also emit message event for instant chat update
      emitToUser(recipient, 'message:new', {
        messageId: message._id,
        conversation: conversationId,
        sender: req.user,
        content: content,
        messageType: message.messageType,
        createdAt: message.createdAt
      });
    } catch (notifError) {
      console.error('Error sending notification:', notifError);
      // Don't fail the message send if notification fails
    }

    res.status(201).json({
      success: true,
      data: populatedMessage
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get conversation messages
// @route   GET /api/messages/conversation/:userId
// @access  Private
export const getConversationMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const conversationId = getConversationId(req.user._id, userId);

    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'username email role')
      .populate('recipient', 'username email role')
      .sort('createdAt');

    // Mark messages as read
    await Message.updateMany(
      {
        conversation: conversationId,
        recipient: req.user._id,
        read: false
      },
      { read: true }
    );

    res.status(200).json({
      success: true,
      count: messages.length,
      conversationId,
      data: messages
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all conversations
// @route   GET /api/messages/conversations
// @access  Private
export const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get all messages where user is sender or recipient
    const messages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }]
    })
      .populate('sender', 'username email role')
      .populate('recipient', 'username email role')
      .sort('-createdAt');

    // Group by conversation and get latest message
    const conversationsMap = new Map();

    messages.forEach(msg => {
      const convId = msg.conversation;
      if (!conversationsMap.has(convId)) {
        const otherUser = msg.sender._id.toString() === userId.toString() 
          ? msg.recipient 
          : msg.sender;
        
        conversationsMap.set(convId, {
          conversationId: convId,
          otherUser,
          lastMessage: msg,
          unreadCount: 0
        });
      }

      // Count unread messages
      if (msg.recipient._id.toString() === userId.toString() && !msg.read) {
        conversationsMap.get(convId).unreadCount++;
      }
    });

    const conversations = Array.from(conversationsMap.values());

    res.status(200).json({
      success: true,
      count: conversations.length,
      data: conversations
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get unread message count
// @route   GET /api/messages/unread-count
// @access  Private
export const getUnreadCount = async (req, res) => {
  try {
    const count = await Message.countDocuments({
      recipient: req.user._id,
      read: false
    });

    res.status(200).json({
      success: true,
      count
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
