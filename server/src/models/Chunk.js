import mongoose from 'mongoose';

const chunkSchema = new mongoose.Schema({
    storyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Story', required: true },
    index: { type: Number, required: true },
    text: { type: String, required: true },
    summary: { type: String },
    imagePrompt: { type: String },
    imageUrl: { type: String },
    status: {
        type: String,
        enum: ['pending', 'processing', 'done', 'failed'],
        default: 'pending',
    },
    error: { type: String },
}, { timestamps: true });

// Compound index to ensure unique chunk index per story
chunkSchema.index({ storyId: 1, index: 1 }, { unique: true });

const Chunk = mongoose.model('Chunk', chunkSchema);
export default Chunk;
