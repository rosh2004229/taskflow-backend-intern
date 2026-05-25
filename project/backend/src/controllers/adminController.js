const User = require('../models/User');
const Task = require('../models/Task');

/**
 * @route  GET /api/v1/admin/users
 * @access Admin only
 */
const getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find({}).select('-password').skip(skip).limit(limit).lean(),
      User.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: users,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  PATCH /api/v1/admin/users/:id/role
 * @access Admin only
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be "user" or "admin".' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    res.status(200).json({ success: true, message: `Role updated to "${role}"`, data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  DELETE /api/v1/admin/users/:id
 * @access Admin only
 */
const deactivateUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate yourself.' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    res.status(200).json({ success: true, message: 'User deactivated.', data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  GET /api/v1/admin/stats
 * @access Admin only
 */
const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, tasksByStatus, usersByRole] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Task.countDocuments(),
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    ]);

    res.status(200).json({
      success: true,
      data: { totalUsers, totalTasks, tasksByStatus, usersByRole },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, updateUserRole, deactivateUser, getStats };
