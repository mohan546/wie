import Work from '../models/Work.js';
import User from '../models/User.js';
import { notifyWorkAssignment, notifyWorkSubmission, notifyWorkCompletion, notifyNewWorkPosted } from '../utils/notificationUtils.js';
import { emitToUser, getIO } from '../config/socket.js';

// @desc    Create a new work task
// @route   POST /api/works/create
// @access  Private (Startup only)
export const createWork = async (req, res) => {
  try {
    const { title, description, skillsRequired, budget, dueDate, fileUrl } = req.body;

    // Verify user is a startup
    if (req.user.role !== 'startup') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only startups can create work tasks' 
      });
    }

    const work = await Work.create({
      title,
      description,
      skillsRequired: skillsRequired || [],
      budget,
      dueDate,
      fileUrl,
      createdBy: req.user._id,
      status: 'Open'
    });

    // Populate the work with creator details
    await work.populate('createdBy', 'username name email role');

    // Find all experts, students, and freelancers to notify
    try {
      const expertUsers = await User.find({
        role: { $in: ['expert', 'student', 'freelancer'] },
        _id: { $ne: req.user._id } // Exclude the creator
      }).select('_id name username email');

      console.log(`📢 Notifying ${expertUsers.length} experts about new work: ${work.title}`);

      // Create notifications for all experts
      if (expertUsers.length > 0) {
        await notifyNewWorkPosted(work, req.user, expertUsers);
        
        // Emit real-time socket event to all experts
        const io = getIO();
        expertUsers.forEach(expert => {
          emitToUser(expert._id.toString(), 'new_work_posted', {
            workId: work._id,
            title: work.title,
            description: work.description,
            budget: work.budget,
            skillsRequired: work.skillsRequired,
            dueDate: work.dueDate,
            startupName: req.user.name || req.user.username,
            startupId: req.user._id,
            message: `New Work Posted: ${work.title} by ${req.user.name || req.user.username}`,
            createdAt: work.createdAt
          });
        });
      }
    } catch (notifError) {
      console.error('❌ Error sending work notifications:', notifError);
      // Don't fail the request if notifications fail
    }

    res.status(201).json({
      success: true,
      data: work
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all open work tasks
// @route   GET /api/works/open
// @access  Private (Experts, Students, Freelancers)
export const getAllOpenWorks = async (req, res) => {
  try {
    const works = await Work.find({ status: 'Open' })
      .populate('createdBy', 'username email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: works.length,
      data: works
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get works created by logged-in startup
// @route   GET /api/works/my-works
// @access  Private (Startup only)
export const getMyWorks = async (req, res) => {
  try {
    const works = await Work.find({ createdBy: req.user._id })
      .populate('assignedTo', 'username email role')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: works.length,
      data: works
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get works assigned to logged-in user
// @route   GET /api/works/assigned
// @access  Private
export const getAssignedWorks = async (req, res) => {
  try {
    const works = await Work.find({ assignedTo: req.user._id })
      .populate('createdBy', 'username email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: works.length,
      data: works
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Accept a work task
// @route   POST /api/works/:id/accept
// @access  Private (Expert, Student, Freelancer)
export const acceptWork = async (req, res) => {
  try {
    const work = await Work.findById(req.params.id);

    if (!work) {
      return res.status(404).json({
        success: false,
        message: 'Work not found'
      });
    }

    if (work.status !== 'Open') {
      return res.status(400).json({
        success: false,
        message: 'This work is no longer available'
      });
    }

    // Prevent startups from accepting work
    if (req.user.role === 'startup') {
      return res.status(403).json({
        success: false,
        message: 'Startups cannot accept work tasks'
      });
    }

    work.status = 'Assigned';
    work.assignedTo = req.user._id;
    await work.save();

    const updatedWork = await Work.findById(work._id)
      .populate('createdBy', 'username email')
      .populate('assignedTo', 'username email role');

    // Send notification to startup
    try {
      await notifyWorkAssignment(work, updatedWork.createdBy, req.user);
    } catch (notifError) {
      console.error('Error sending work assignment notification:', notifError);
    }

    res.status(200).json({
      success: true,
      data: updatedWork
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Submit work completion
// @route   POST /api/works/:id/submit
// @access  Private (Assigned user only)
export const submitWork = async (req, res) => {
  try {
    const { submissionUrl, submissionNotes } = req.body;
    const work = await Work.findById(req.params.id);

    if (!work) {
      return res.status(404).json({
        success: false,
        message: 'Work not found'
      });
    }

    // Verify the work is assigned to this user
    if (!work.assignedTo || work.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this work'
      });
    }

    if (work.status !== 'Assigned') {
      return res.status(400).json({
        success: false,
        message: 'This work cannot be submitted'
      });
    }

    work.status = 'Submitted';
    work.submissionUrl = submissionUrl;
    work.submissionNotes = submissionNotes;
    work.submittedAt = new Date();
    await work.save();

    const updatedWork = await Work.findById(work._id)
      .populate('createdBy', 'username email')
      .populate('assignedTo', 'username email role');

    // Send notification to startup
    try {
      await notifyWorkSubmission(work, req.user, updatedWork.createdBy);
    } catch (notifError) {
      console.error('Error sending work submission notification:', notifError);
    }

    res.status(200).json({
      success: true,
      data: updatedWork
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Mark work as completed
// @route   POST /api/works/:id/complete
// @access  Private (Creator only)
export const completeWork = async (req, res) => {
  try {
    const work = await Work.findById(req.params.id);

    if (!work) {
      return res.status(404).json({
        success: false,
        message: 'Work not found'
      });
    }

    // Verify the work was created by this user
    if (work.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the creator can mark work as completed'
      });
    }

    if (work.status !== 'Submitted') {
      return res.status(400).json({
        success: false,
        message: 'Work must be submitted before it can be completed'
      });
    }

    work.status = 'Completed';
    work.completedAt = new Date();
    await work.save();

    const updatedWork = await Work.findById(work._id)
      .populate('createdBy', 'username email')
      .populate('assignedTo', 'username email role');

    // Send notification to expert
    try {
      await notifyWorkCompletion(work, req.user, updatedWork.assignedTo);
    } catch (notifError) {
      console.error('Error sending work completion notification:', notifError);
    }

    res.status(200).json({
      success: true,
      data: updatedWork
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete a work task
// @route   DELETE /api/works/:id
// @access  Private (Creator only)
export const deleteWork = async (req, res) => {
  try {
    const work = await Work.findById(req.params.id);

    if (!work) {
      return res.status(404).json({
        success: false,
        message: 'Work not found'
      });
    }

    // Verify the work was created by this user
    if (work.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the creator can delete this work'
      });
    }

    await work.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Work deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
