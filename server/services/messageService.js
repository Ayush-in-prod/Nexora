import Message from '../models/Message.js';
import { emitToContract } from '../socket.js';

const populateMessage = (query) => query
  .populate({ path: 'senderId', select: 'name role profileImage' });

export const createSystemMessage = async ({ contractId, senderId, content }) => {
  if (!contractId || !senderId || !content) return null;

  const message = await Message.create({
    contractId,
    senderId,
    content,
    type: 'system',
    isRead: false,
  });

  const populatedMessage = await populateMessage(Message.findById(message._id)).lean();
  emitToContract(contractId, 'message_received', populatedMessage);
  return populatedMessage;
};
