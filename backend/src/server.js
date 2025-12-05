import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import connectDB from './config/db.js';
import exampleRoutes from './routes/exampleRoutes.js';
import authRoutes from './routes/authRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import workRoutes from './routes/workRoutes.js';
import gdRoutes from './routes/gdRoutes.js';
import internshipRoutes from './routes/internshipRoutes.js';
import volunteerRoutes from './routes/volunteerRoutes.js';
import fundingRoutes from './routes/fundingRoutes.js';
import vcRoutes from './routes/vcRoutes.js';
import investmentRoutes from './routes/investmentRoutes.js';
import startupRoutes from './routes/startupRoutes.js';
import userRoutes from './routes/userRoutes.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use('/api', exampleRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/work', workRoutes);
app.use('/api/gd', gdRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/volunteer', volunteerRoutes);
app.use('/api/funding', fundingRoutes);
app.use('/api/vc', vcRoutes);
app.use('/api/investments', investmentRoutes);
app.use('/api/startups', startupRoutes);
app.use('/api/users', userRoutes); // User profile routes

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'CollabSphere API is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {},
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 http://localhost:${PORT}`);
});
