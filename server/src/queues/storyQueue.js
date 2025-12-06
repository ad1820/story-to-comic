import { getChannel } from '../config/rabbitmq.js';

const QUEUE_NAME = 'story_process';

const addStoryJob = async (data) => {
    console.log(`[StoryProducer] Getting channel...`);
    const channel = await getChannel();
    console.log(`[StoryProducer] Asserting queue: ${QUEUE_NAME}...`);
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log(`[StoryProducer] Sending message to queue: ${QUEUE_NAME}...`);
    channel.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(data)), { persistent: true });
    console.log(`[RabbitMQ] Sent story job: ${data.storyId}`);
    // Return a mock job ID or similar if needed, but RabbitMQ doesn't return ID like BullMQ
    return { id: `rabbitmq-${Date.now()}` };
};

export default { add: addStoryJob };
