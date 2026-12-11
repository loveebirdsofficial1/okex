import express from 'express';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { getInrRate, formatInrFromUsd } from '../utils/currency.js';
import {
  balanceSnapshot,
  isFullBalanceRequest,
  readAmount,
  roundUsd,
} from '../utils/money.js';

function formatInr(value) {
  return `₹${Math.round(Number(value) || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

const router = express.Router();

router.post('/', protect, async (req, res) => {
  try {
    const { type, amount, amount_inr, method, wallet_address, tx_hash, full_balance } = req.body;

    if (!type) {
      return res.status(400).json({ message: 'Type is required' });
    }

    const rate = await getInrRate();
    const requested = readAmount({ amount, amount_inr }, rate);

    if (requested.usd <= 0) {
      return res.status(400).json({ message: 'A valid amount is required' });
    }

    let finalAmount = requested.usd;
    let finalInr = requested.inr;
    let finalMethod = method || 'USDT_TRC20';
    let bankDetails = null;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!finalMethod) {
      finalMethod = 'Bank Transfer';
    }

    if (type === 'withdrawal') {
      if (!user.withdrawal_enabled) {
        return res.status(400).json({ message: 'Withdrawals are disabled for your account' });
      }

      const snapshot = balanceSnapshot(user, rate);

      /*
       * If the user asked for the whole available balance, deduct the exact
       * stored amount instead of a re-converted value. Otherwise ₹1300 of
       * available balance could leave a few rupees behind.
       */
      const fullBalance = snapshot.availableUsd > 0 && (
        requested.source === 'inr'
          ? (full_balance === true || isFullBalanceRequest(requested.inr, snapshot.availableInr))
          : Math.abs(requested.usd - snapshot.availableUsd) <= 1e-8
      );

      if (fullBalance) {
        finalAmount = snapshot.availableUsd;
        finalInr = snapshot.availableInr;
      }

      if (finalAmount > snapshot.availableUsd + 1e-8) {
        return res.status(400).json({
          message: `Insufficient available balance. Available balance is ${formatInr(snapshot.availableInr)}.`,
        });
      }

      if (finalMethod === 'Bank Transfer') {
        if (!user.bank_name || !user.bank_account_holder || !user.bank_account_number) {
          return res.status(400).json({ message: 'Please save your bank details before requesting a bank withdrawal' });
        }
        bankDetails = {
          bank_name: user.bank_name,
          account_holder: user.bank_account_holder,
          account_number: user.bank_account_number,
          ifsc: user.bank_ifsc || '',
          branch: user.bank_branch || '',
        };
      }
    }

    const transaction = await Transaction.create({
      user_id: req.user._id,
      user_email: req.user.email,
      type,
      amount: roundUsd(finalAmount),
      amount_inr: finalInr,
      method: finalMethod,
      wallet_address: wallet_address || '',
      tx_hash: tx_hash || '',
      bank_details: bankDetails,
    });

    await Notification.create({
      user_id: req.user._id,
      user_email: 'admin',
      title: type === 'deposit' ? 'New Deposit Request' : 'New Withdrawal Request',
      message: `${req.user.email} requested a ${type} of ${finalInr > 0 ? formatInr(finalInr) : await formatInrFromUsd(finalAmount)} via ${finalMethod}${bankDetails ? ` to ${bankDetails.bank_name} ${bankDetails.account_number}` : ''}`,
      type: type === 'deposit' ? 'deposit_request' : 'withdrawal_request',
      related_id: transaction._id.toString(),
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const transactions = await Transaction.find({ user_id: req.user._id }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const transactions = await Transaction.find({}).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/approve', protect, adminOnly, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    if (transaction.status !== 'pending') {
      return res.status(400).json({ message: 'Transaction already processed' });
    }

    transaction.status = 'approved';
    transaction.admin_note = `Approved by admin on ${new Date().toISOString()}`;
    await transaction.save();

    const user = await User.findById(transaction.user_id);
    if (user) {
      if (transaction.type === 'deposit') {
        user.balance = roundUsd((Number(user.balance) || 0) + transaction.amount);
        user.total_deposited = roundUsd((Number(user.total_deposited) || 0) + transaction.amount);
      } else {
        user.balance = roundUsd(Math.max(0, (Number(user.balance) || 0) - transaction.amount));
        user.total_withdrawn = roundUsd((Number(user.total_withdrawn) || 0) + transaction.amount);
      }
      await user.save();
    }

    const mayPayOut = transaction.type === 'withdrawal' && transaction.method === 'Bank Transfer';
    await Notification.create({
      user_id: transaction.user_id,
      user_email: transaction.user_email,
      title: `${transaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} Approved`,
      message: `Your ${transaction.type} of ${transaction.amount_inr > 0 ? formatInr(transaction.amount_inr) : await formatInrFromUsd(transaction.amount)} has been approved.${mayPayOut ? ' Payout will be sent to your bank account.' : ''}`,
      type: transaction.type === 'deposit' ? 'deposit_approved' : 'withdrawal_approved',
      related_id: transaction._id.toString(),
    });

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/reject', protect, adminOnly, async (req, res) => {
  try {
    const { reason } = req.body;
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

    transaction.status = 'rejected';
    transaction.admin_note = reason || 'Rejected by admin';
    await transaction.save();

    await Notification.create({
      user_id: transaction.user_id,
      user_email: transaction.user_email,
      title: `${transaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} Rejected`,
      message: `Your ${transaction.type} of ${transaction.amount_inr > 0 ? formatInr(transaction.amount_inr) : await formatInrFromUsd(transaction.amount)} has been rejected. ${reason || ''}`,
      type: transaction.type === 'deposit' ? 'deposit_rejected' : 'withdrawal_rejected',
      related_id: transaction._id.toString(),
    });

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
