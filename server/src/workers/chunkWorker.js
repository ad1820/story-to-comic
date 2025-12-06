import { getChannel } from '../config/rabbitmq.js';
import Chunk from '../models/Chunk.js';
import Story from '../models/Story.js';
import { chunkWorkflow } from '../workflows/chunkWorkflow.js';

const QUEUE_NAME = 'chunk_process';

const processChunkJob = async (msg, channel) => {
    console.log('[ChunkWorker] Received message');
    const jobData = JSON.parse(msg.content.toString());
    const { chunkId, text, storyId } = jobData;
    console.log(`[ChunkWorker] Processing chunk ${chunkId} for story ${storyId}`);

    try {
    await Chunk.findByIdAndUpdate(chunkId, { status: 'processing' });

    const result = await chunkWorkflow.invoke({ text });

    await Chunk.findByIdAndUpdate(chunkId, {
        summary: result.summary,
        imagePrompt: result.imagePrompt,
        imageUrl: result.finalImageUrl,
        status: result.error ? 'failed' : 'done',
        error: result.error
    });

    console.log(`[ChunkWorker] Chunk ${chunkId} completed`);

    const storyChunks = await Chunk.find({ storyId });
    const allDone = storyChunks.every(c => c.status === 'done');

    if (allDone) {
        await Story.findByIdAndUpdate(storyId, { status: 'completed' });
        console.log(`[ChunkWorker] Story ${storyId} completed`);
    }

    channel.ack(msg);

    } catch (error) {
        console.error(`[ChunkWorker] Failed: ${error.message}`);
        await Chunk.findByIdAndUpdate(chunkId, { status: 'failed', error: error.message });
        channel.ack(msg);
    }

};

const startWorker = async () => {
    console.log('[ChunkWorker] Starting worker...');
    const channel = await getChannel();
    console.log(`[ChunkWorker] Asserting queue: ${QUEUE_NAME}...`);
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    channel.prefetch(1); // Process one at a time per worker instance
    console.log('[ChunkWorker] Waiting for messages...');
    channel.consume(QUEUE_NAME, (msg) => {
        if (msg !== null) {
            console.log('[ChunkWorker] Message received!');
            processChunkJob(msg, channel);
        }
    });
};

export default { start: startWorker };
