import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import Contract from './models/Contract.js';
import Message from './models/Message.js';

let ioInstance = null;

const roomName = (contractId) => `contract:${contractId}`;

const isSameId = (a, b) => String(a) === String(b);

const isContractParty = (contract, userId) => (
  contract
  && (isSameId(contract.clientId, userId) || isSameId(contract.freelancerId, userId))
);

const populateMessage = (query) => query
  .populate({ path: 'senderId', select: 'name role profileImage' });

export const emitToContract = (contractId, event, payload) => {
  if (!ioInstance || !contractId) return;
  ioInstance.to(roomName(contractId)).emit(event, payload);
};

export const setupSocket = (server, corsOrigin) => {
  const io = new Server(server, {
    cors: {
      origin: corsOrigin,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      return next();
    } catch (err) {
      return next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('join_room', async ({ contractId }, ack) => {
      try {
        const contract = await Contract.findById(contractId).select('clientId freelancerId');
        if (!isContractParty(contract, socket.user.userId)) {
          return ack?.({ success: false, error: 'Not allowed to join this contract room' });
        }

        socket.join(roomName(contractId));
        return ack?.({ success: true });
      } catch (err) {
        return ack?.({ success: false, error: 'Unable to join chat room' });
      }
    });

    socket.on('send_message', async ({ contractId, content, type = 'text' }, ack) => {
      try {
        const cleanContent = String(content || '').trim();
        if (!cleanContent) return ack?.({ success: false, error: 'Message cannot be empty' });

        const contract = await Contract.findById(contractId).select('clientId freelancerId');
        if (!isContractParty(contract, socket.user.userId)) {
          return ack?.({ success: false, error: 'Not allowed to message in this contract' });
        }

        const message = await Message.create({
          contractId,
          senderId: socket.user.userId,
          content: cleanContent,
          type,
          isRead: false,
        });

        const populatedMessage = await populateMessage(Message.findById(message._id)).lean();
        io.to(roomName(contractId)).emit('message_received', populatedMessage);
        return ack?.({ success: true, message: populatedMessage });
      } catch (err) {
        return ack?.({ success: false, error: 'Unable to send message' });
      }
    });

    socket.on('typing_indicator', async ({ contractId, isTyping = true }) => {
      const contract = await Contract.findById(contractId).select('clientId freelancerId');
      if (!isContractParty(contract, socket.user.userId)) return;

      socket.to(roomName(contractId)).emit('typing_indicator', {
        contractId,
        userId: socket.user.userId,
        isTyping,
      });
    });

    socket.on('mark_read', async ({ contractId }, ack) => {
      try {
        const contract = await Contract.findById(contractId).select('clientId freelancerId');
        if (!isContractParty(contract, socket.user.userId)) {
          return ack?.({ success: false, error: 'Not allowed to update this chat' });
        }

        await Message.updateMany(
          { contractId, senderId: { $ne: socket.user.userId }, isRead: false },
          { $set: { isRead: true } },
        );

        io.to(roomName(contractId)).emit('mark_read', {
          contractId,
          readerId: socket.user.userId,
        });
        return ack?.({ success: true });
      } catch (err) {
        return ack?.({ success: false, error: 'Unable to mark messages as read' });
      }
    });
  });

  ioInstance = io;
  return io;
};
