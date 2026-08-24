const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const totalComplaints = await prisma.complaint.count();
    
    const statusGroups = await prisma.complaint.groupBy({
      by: ['status'],
      _count: { status: true }
    });
    
    const categoryGroups = await prisma.complaint.groupBy({
      by: ['category'],
      _count: { category: true }
    });
    
    const priorityGroups = await prisma.complaint.groupBy({
      by: ['priority'],
      _count: { priority: true }
    });

    const setting = await prisma.setting.findUnique({ where: { key: 'overdue_threshold_days' } });
    const thresholdDays = setting ? parseInt(setting.value, 10) : 7;
    
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() - thresholdDays);

    const overdueCount = await prisma.complaint.count({
      where: {
        status: { not: 'RESOLVED' },
        createdAt: { lt: thresholdDate }
      }
    });

    const recentComplaints = await prisma.complaint.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, flatNumber: true } }
      }
    });

    const countByStatus = { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0 };
    statusGroups.forEach(g => { countByStatus[g.status] = g._count.status; });

    const countByCategory = {};
    categoryGroups.forEach(g => { countByCategory[g.category] = g._count.category; });

    const countByPriority = {};
    priorityGroups.forEach(g => { countByPriority[g.priority] = g._count.priority; });

    res.json({
      totalComplaints,
      countByStatus,
      countByCategory,
      countByPriority,
      overdueCount,
      recentComplaints,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
