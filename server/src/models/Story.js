import mongoose from 'mongoose';

const storySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    originalText: { type: String },
    title: { type: String, default: 'Untitled Story' },
    chunkCount: { type: Number, default: 0 },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending',
    },
    jobId: { type: String }, 
}, { timestamps: true });

const Story = mongoose.model('Story', storySchema);
export default Story;
