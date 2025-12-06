import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import Project from '../models/Project.js';

const router = express.Router();

// Get user's projects
router.get('/my-projects', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Find all projects where the user is the owner or a collaborator
    const projects = await Project.find({
      $or: [
        { owner: userId },
        { collaborators: userId }
      ]
    }).populate('owner', 'username email')
      .populate('collaborators', 'username email')
      .sort({ createdAt: -1 });

    // Calculate stats
    const totalProjects = projects.length;
    const activeProjects = projects.filter(p => p.status === 'active').length;
    const completedProjects = projects.filter(p => p.status === 'completed').length;

    res.json({
      success: true,
      projects,
      stats: {
        total: totalProjects,
        active: activeProjects,
        completed: completedProjects
      }
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch projects'
    });
  }
});

// Create new project
router.post('/create', authenticateToken, async (req, res) => {
  try {
    const { title, description, requiredSkills, budget, deadline, category } = req.body;

    const newProject = new Project({
      owner: req.user.id,
      title,
      description,
      requiredSkills: requiredSkills || [],
      budget,
      deadline,
      category,
      status: 'active'
    });

    await newProject.save();

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      project: newProject
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create project'
    });
  }
});

// Update project status
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is the owner
    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this project'
      });
    }

    project.status = status;
    await project.save();

    res.json({
      success: true,
      message: 'Project status updated',
      project
    });
  } catch (error) {
    console.error('Update project status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update project status'
    });
  }
});

export default router;
