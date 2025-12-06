import express from 'express';
import { uploadStory, getStoryStatus, getStoryResult, regenerateChunk } from '../controllers/storyController.js';
import { protect } from '../middlewares/authMiddleware.js';
import upload from '../middlewares/uploadMiddleware.js';



const router = express.Router();

router.post('/upload', protect, upload.single('file'), uploadStory);
router.get('/status/:id', protect, getStoryStatus);
router.get('/result/:id', protect, getStoryResult);
router.post('/chunk/:id/regenerate', protect, regenerateChunk);

export default router;