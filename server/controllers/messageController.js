import Contract from '../models/Contract.js';
import Message from '../models/Message.js';

const isSameId = (a, b) => String(a) === String(b);

const ensureContractParty = async (contractId, userId) => {
  const contract = await Contract.findById(contractId).select('clientId freelancerId');
  if (!contract) {
    const error = new Error('Contract not found');
    error.statusCode = 404;
    throw error;
  }

  if (!isSameId(contract.clientId, userId) && !isSameId(contract.freelancerId, userId)) {
    const error = new Error('Only contract parties can access messages');
    error.statusCode = 403;
    throw error;
  }

  return contract;
};

const populateMessage = (query) => query
  .populate({ path: 'senderId', select: 'name role profileImage' });

export const getMessagesByContract = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { contractId } = req.params;
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 30)));

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    await ensureContractParty(contractId, userId);

    const [messages, total] = await Promise.all([
      populateMessage(
        Message.find({ contractId })
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit),
      ).lean(),
      Message.countDocuments({ contractId }),
    ]);

    return res.json({
      messages: messages.reverse(),
      page,
      limit,
      total,
      hasMore: page * limit < total,
    });
  } catch (err) {
    next(err);
  }
};

export const markContractMessagesRead = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { contractId } = req.params;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    await ensureContractParty(contractId, userId);
    await Message.updateMany(
      { contractId, senderId: { $ne: userId }, isRead: false },
      { $set: { isRead: true } },
    );

    return res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
