const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { sendStatusChangeEmail } = require('../services/email');

const router = express.Router();
const prisma = new PrismaClient();

const getOverdueThreshold = async () => {
  const setting = await prisma.setting.findUnique({ where: { key: 'overdue_threshold_days' } });
  return setting ? parseInt(setting.value, 10) : 7;
};

router.post('/', authenticate, authorize('RESIDENT'), upload.single('photo'), async (req, res) => {
  try {
    const { category, description, priority } = req.body;
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    if (!category || !description) {
      return res.status(400).json({ error: 'Category and description are required' });
    }

    const complaint = await prisma.complaint.create({
      data: {
        userId: req.user.id,
        category,
        description,
        priority: priority || 'MEDIUM',
        photoUrl,
      },
    });

    res.status(201).json(complaint);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    const { status, category, priority, search, sort, dateFrom, dateTo } = req.query;

    let whereClause = {};
    if (req.user.role === 'RESIDENT') {
      whereClause.userId = req.user.id;
    }

    if (status) whereClause.status = status;
    if (category) whereClause.category = category;
    if (priority) whereClause.priority = priority;
    if (search) {
      whereClause.description = {
        contains: search,
      };
    }

    // Date range filtering
    if (dateFrom || dateTo) {
      whereClause.createdAt = {};
      if (dateFrom) {
        whereClause.createdAt.gte = new Date(dateFrom);
      }
      if (dateTo) {
        // Set to end of day
        const endDate = new Date(dateTo);
        endDate.setHours(23, 59, 59, 999);
        whereClause.createdAt.lte = endDate;
      }
    }

    let orderBy = {};
    if (sort === 'asc') {
      orderBy = { createdAt: 'asc' };
    } else {
      orderBy = { createdAt: 'desc' }; // default
    }

    const complaints = await prisma.complaint.findMany({
      where: whereClause,
      orderBy,
      include: {
        user: {
          select: { id: true, name: true, flatNumber: true },
        },
      },
    });

    const thresholdDays = await getOverdueThreshold();
    const now = new Date();

    const complaintsWithOverdue = complaints.map(c => {
      const isOverdue = c.status !== 'RESOLVED' && 
        ((now - new Date(c.createdAt)) / (1000 * 60 * 60 * 24) > thresholdDays);
      return { ...c, isOverdue };
    });

    // Sort overdue complaints to the top for admin users
    if (req.user.role === 'ADMIN') {
      complaintsWithOverdue.sort((a, b) => {
        if (a.isOverdue && !b.isOverdue) return -1;
        if (!a.isOverdue && b.isOverdue) return 1;
        return 0; // preserve existing order within each group
      });
    }

    res.json(complaintsWithOverdue);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const complaintId = parseInt(req.params.id, 10);
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        user: { select: { id: true, name: true, flatNumber: true } },
        history: {
          include: {
            changedBy: { select: { id: true, name: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    if (req.user.role === 'RESIDENT' && complaint.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json(complaint);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const complaintId = parseInt(req.params.id, 10);
    const { status, priority, note } = req.body;

    const existingComplaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: { user: true }
    });

    if (!existingComplaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    const updateData = {};
    if (priority) updateData.priority = priority;
    if (status) updateData.status = status;

    const updatedComplaint = await prisma.complaint.update({
      where: { id: complaintId },
      data: updateData,
    });

    if (status && status !== existingComplaint.status) {
      await prisma.complaintHistory.create({
        data: {
          complaintId,
          changedById: req.user.id,
          oldStatus: existingComplaint.status,
          newStatus: status,
          note: note || null,
        }
      });
      
      await sendStatusChangeEmail(updatedComplaint, existingComplaint.user, existingComplaint.status, status);
    }

    res.json(updatedComplaint);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
