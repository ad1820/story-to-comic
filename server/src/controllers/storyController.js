import Story from '../models/Story.js';
import Chunk from '../models/Chunk.js';
import storyQueue from '../queues/storyQueue.js';
import chunkQueue from '../queues/chunkQueue.js';
import fs from 'fs';

const uploadStory = async (req, res) => {
    try {
        const { text } = req.body;
        const file = req.file;

        if (!text && !file) {
            return res.status(400).json({ message: 'Please provide text or upload a PDF file' });
        }

        let filePath = null;
        if (file) {
            filePath = file.path;
        }

        const story = await Story.create({
            userId: req.user._id, 
            originalText: text || '',
            status: 'pending',
        });

        const job = await storyQueue.add({
            storyId: story._id,
            filePath,
            text,
        });

        story.jobId = job.id;
        await story.save();

        res.status(201).json({
            _id: story._id,
            status: story.status,
            jobId: job.id,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getStoryStatus = async (req, res) => {
    try {
        const story = await Story.findById(req.params.id);
        if (!story) return res.status(404).json({ message: 'Story not found' });

        const chunks = await Chunk.find({ storyId: story._id }).select('status');
        const total = chunks.length;
        const completed = chunks.filter(c => c.status === 'done').length;
        const failed = chunks.filter(c => c.status === 'failed').length;

        res.json({
            status: story.status,
            chunkCount: story.chunkCount,
            progress: {
                total,
                completed,
                failed,
                percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getStoryResult = async (req, res) => {
    try {
        const story = await Story.findById(req.params.id);
        if (!story) return res.status(404).json({ message: 'Story not found' });

        const chunks = await Chunk.find({ storyId: story._id }).sort({ index: 1 });

        res.json({
            story,
            chunks,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const regenerateChunk = async (req, res) => {
    try {
        const chunk = await Chunk.findById(req.params.id);
        if (!chunk) return res.status(404).json({ message: 'Chunk not found' });

        chunk.status = 'pending';
        chunk.error = undefined;
        await chunk.save();

        await chunkQueue.add({
            chunkId: chunk._id,
            text: chunk.text,
            storyId: chunk.storyId,
        });

        res.json({ message: 'Regeneration started', chunk });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export { uploadStory, getStoryStatus, getStoryResult, regenerateChunk };
 