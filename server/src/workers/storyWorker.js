import { getChannel } from '../config/rabbitmq.js';
import Story from '../models/Story.js';
import Chunk from '../models/Chunk.js';
import chunkQueue from '../queues/chunkQueue.js';
import { storyWorkflow } from '../workflows/storyWorkflow.js';

const QUEUE_NAME = 'story_process';

const processStoryJob = async (msg, channel) => {
    const jobData = JSON.parse(msg.content.toString());
    const { storyId, filePath, text } = jobData;
    console.log(`[StoryWorker] Processing story ${storyId}`);

    try {
        await Story.findByIdAndUpdate(storyId, { status: 'processing' });

        const initialState = {
            filePath: filePath || null,
            rawText: text || null,
        };

        const result = await storyWorkflow.invoke(initialState);
        const chunks = result.chunks;

        console.log(`[StoryWorker] Generated ${chunks.length} chunks`);

        await Story.findByIdAndUpdate(storyId, { chunkCount: chunks.length });

        for (let i = 0; i < chunks.length; i++) {
            const chunk = await Chunk.create({
                storyId,
                index: i,
                text: chunks[i],
                status: 'pending'
            });

            await chunkQueue.add({
                chunkId: chunk._id,
                text: chunks[i],
                storyId
            });
        }

        if (chunks.length === 0) {
            await Story.findByIdAndUpdate(storyId, { status: 'completed' });
        }

        channel.ack(msg);

    } catch (error) {
        console.error(`[StoryWorker] Failed: ${error.message}`);
        await Story.findByIdAndUpdate(storyId, { status: 'failed' });
        // channel.nack(msg); // Or ack if we don't want to retry indefinitely without logic
        channel.ack(msg); // Ack to remove from queue, since we marked DB as failed
    }
};

const startWorker = async () => {
    console.log('[StoryWorker] Starting worker...');
    const channel = await getChannel();
    console.log(`[StoryWorker] Asserting queue: ${QUEUE_NAME}...`);
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    channel.prefetch(1);
    console.log('[StoryWorker] Waiting for messages...');
    channel.consume(QUEUE_NAME, (msg) => {
        if (msg !== null) {
            console.log('[StoryWorker] Message received!');
            processStoryJob(msg, channel);
        }
    });
};

export default { start: startWorker };
