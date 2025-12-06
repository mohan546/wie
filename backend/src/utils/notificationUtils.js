import Notification from '../models/Notification.js';
import { emitToUser } from '../config/socket.js';

/**
 * Create and emit a notification
 * @param {Object} params - Notification parameters
 * @returns {Promise<Notification>}
 */
export const createAndEmitNotification = async ({
  recipient,
  sender,
  type,
  title,
  message,
  messageId = null,
  messagePreview = null,
  actionUrl = null,
  priority = 'normal',
  data = {}
}) => {
  try {
    // Create notification in database
    const notification = await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      messageId,
      messagePreview,
      actionUrl,
      priority,
      data,
      read: false
    });

    // Populate sender details
    await notification.populate('sender', 'name email role');

    // Emit real-time notification to user
    emitToUser(recipient, 'notification:new', {
      id: notification._id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      messagePreview: notification.messagePreview,
      sender: notification.sender,
      actionUrl: notification.actionUrl,
      priority: notification.priority,
      createdAt: notification.createdAt,
      read: false
    });

    console.log(`🔔 Notification sent to user ${recipient}: ${title}`);
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Notify on new message
 */
export const notifyNewMessage = async (messageData, sender, recipient) => {
  const preview = messageData.content.length > 30 
    ? messageData.content.substring(0, 30) + '...' 
    : messageData.content;

  return createAndEmitNotification({
    recipient: recipient._id || recipient,
    sender: sender._id || sender,
    type: 'message',
    title: `New message from ${sender.name || 'User'}`,
    message: preview,
    messageId: messageData._id,
    messagePreview: preview,
    actionUrl: `/messages/${sender._id || sender}`,
    priority: 'normal'
  });
};

/**
 * Notify on pitch request (high priority for VCs)
 */
export const notifyPitchRequest = async (pitchRequest, startup, vc) => {
  return createAndEmitNotification({
    recipient: vc._id || vc,
    sender: startup._id || startup,
    type: 'pitch_request',
    title: `You received a pitch request from ${startup.companyName || startup.name}`,
    message: `${startup.companyName || startup.name} is requesting $${pitchRequest.amountRequested.toLocaleString()} in funding`,
    actionUrl: `/messages/${startup._id || startup}`,
    priority: 'high',
    data: {
      pitchId: pitchRequest._id,
      amountRequested: pitchRequest.amountRequested,
      pitchDeckUrl: pitchRequest.pitchDeckUrl
    }
  });
};

/**
 * Notify on work assignment
 */
export const notifyWorkAssignment = async (work, startup, expert) => {
  return createAndEmitNotification({
    recipient: expert._id || expert,
    sender: startup._id || startup,
    type: 'work_assigned',
    title: `New work assigned: ${work.title}`,
    message: `${startup.name || 'A startup'} has assigned you a new task`,
    actionUrl: `/expert-dashboard`,
    priority: 'normal',
    data: {
      workId: work._id,
      budget: work.budget,
      dueDate: work.dueDate
    }
  });
};

/**
 * Notify on work submission
 */
export const notifyWorkSubmission = async (work, expert, startup) => {
  return createAndEmitNotification({
    recipient: startup._id || startup,
    sender: expert._id || expert,
    type: 'work_submitted',
    title: `Work submitted: ${work.title}`,
    message: `${expert.name || 'An expert'} has submitted their work`,
    actionUrl: `/offer-work`,
    priority: 'normal',
    data: {
      workId: work._id,
      submissionUrl: work.submissionUrl,
      submissionNotes: work.submissionNotes
    }
  });
};

/**
 * Notify on work completion
 */
export const notifyWorkCompletion = async (work, startup, expert) => {
  return createAndEmitNotification({
    recipient: expert._id || expert,
    sender: startup._id || startup,
    type: 'work_completed',
    title: `Work completed: ${work.title}`,
    message: `${startup.name || 'The startup'} has marked your work as completed`,
    actionUrl: `/expert-dashboard`,
    priority: 'normal',
    data: {
      workId: work._id,
      budget: work.budget
    }
  });
};

/**
 * Notify on funding approved
 */
export const notifyFundingApproved = async (pitch, vc, startup, amount) => {
  return createAndEmitNotification({
    recipient: startup._id || startup,
    sender: vc._id || vc,
    type: 'funding_approved',
    title: `Funding Approved! 🎉`,
    message: `${vc.name || 'A VC'} has approved $${amount.toLocaleString()} in funding`,
    actionUrl: `/messages/${vc._id || vc}`,
    priority: 'high',
    data: {
      pitchId: pitch._id,
      amount: amount,
      vcName: vc.name
    }
  });
};

/**
 * Notify on funding rejected
 */
export const notifyFundingRejected = async (pitch, vc, startup, reason = null) => {
  return createAndEmitNotification({
    recipient: startup._id || startup,
    sender: vc._id || vc,
    type: 'funding_rejected',
    title: `Pitch Update`,
    message: reason || `Your pitch request has been updated by ${vc.name || 'the VC'}`,
    actionUrl: `/messages/${vc._id || vc}`,
    priority: 'normal',
    data: {
      pitchId: pitch._id,
      status: pitch.status
    }
  });
};

/**
 * Notify all experts when new work is posted
 */
export const notifyNewWorkPosted = async (work, startup, expertUsers) => {
  try {
    const notifications = [];
    
    for (const expert of expertUsers) {
      const notification = await createAndEmitNotification({
        recipient: expert._id,
        sender: startup._id || startup,
        type: 'new_work_posted',
        title: `New Work Posted: ${work.title}`,
        message: `${startup.name || startup.username || 'A startup'} posted a new work opportunity`,
        actionUrl: `/expert-dashboard`,
        priority: 'normal',
        data: {
          workId: work._id,
          workTitle: work.title,
          budget: work.budget,
          skillsRequired: work.skillsRequired,
          dueDate: work.dueDate
        }
      });
      notifications.push(notification);
    }
    
    console.log(`✅ Notified ${expertUsers.length} experts about new work: ${work.title}`);
    return notifications;
  } catch (error) {
    console.error('Error notifying experts about new work:', error);
    throw error;
  }
};

/**
 * Mark notifications as read when user opens chat/work page
 */
export const markRelatedNotificationsAsRead = async (userId, relatedUserId = null, type = null) => {
  try {
    const query = { recipient: userId, read: false };
    
    if (relatedUserId) {
      query.sender = relatedUserId;
    }
    
    if (type) {
      query.type = type;
    }

    const result = await Notification.updateMany(query, { read: true });
    
    console.log(`✅ Marked ${result.modifiedCount} notifications as read for user ${userId}`);
    return result;
  } catch (error) {
    console.error('Error marking notifications as read:', error);
    throw error;
  }
};

export default {
  createAndEmitNotification,
  notifyNewMessage,
  notifyPitchRequest,
  notifyWorkAssignment,
  notifyWorkSubmission,
  notifyWorkCompletion,
  notifyFundingApproved,
  notifyFundingRejected,
  notifyNewWorkPosted,
  markRelatedNotificationsAsRead
};
