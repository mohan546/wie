import Example from '../models/exampleModel.js';

// @desc    Test API endpoint
// @route   GET /api/test
// @access  Public
export const testAPI = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'API is working! 🎉',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message,
    });
  }
};

// @desc    Get all examples
// @route   GET /api/examples
// @access  Public
export const getExamples = async (req, res) => {
  try {
    const examples = await Example.find();
    
    res.status(200).json({
      success: true,
      count: examples.length,
      data: examples,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message,
    });
  }
};

// @desc    Get single example
// @route   GET /api/examples/:id
// @access  Public
export const getExample = async (req, res) => {
  try {
    const example = await Example.findById(req.params.id);
    
    if (!example) {
      return res.status(404).json({
        success: false,
        message: 'Example not found',
      });
    }
    
    res.status(200).json({
      success: true,
      data: example,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message,
    });
  }
};

// @desc    Create example
// @route   POST /api/examples
// @access  Public
export const createExample = async (req, res) => {
  try {
    const example = await Example.create(req.body);
    
    res.status(201).json({
      success: true,
      data: example,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Validation Error',
      error: error.message,
    });
  }
};

// @desc    Update example
// @route   PUT /api/examples/:id
// @access  Public
export const updateExample = async (req, res) => {
  try {
    const example = await Example.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    
    if (!example) {
      return res.status(404).json({
        success: false,
        message: 'Example not found',
      });
    }
    
    res.status(200).json({
      success: true,
      data: example,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Validation Error',
      error: error.message,
    });
  }
};

// @desc    Delete example
// @route   DELETE /api/examples/:id
// @access  Public
export const deleteExample = async (req, res) => {
  try {
    const example = await Example.findByIdAndDelete(req.params.id);
    
    if (!example) {
      return res.status(404).json({
        success: false,
        message: 'Example not found',
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Example deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message,
    });
  }
};
