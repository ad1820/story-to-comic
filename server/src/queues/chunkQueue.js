import { getChannel } from '../config/rabbitmq.js';

const QUEUE_NAME = 'chunk_process';

const addChunkJob = async (data) => {
    console.log(`[ChunkProducer] Getting channel...`);
    const channel = await getChannel();
    console.log(`[ChunkProducer] Asserting queue: ${QUEUE_NAME}...`);
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log(`[ChunkProducer] Sending message to queue: ${QUEUE_NAME}...`);
    channel.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(data)), { persistent: true });
    console.log(`[RabbitMQ] Sent chunk job: ${data.chunkId}`);
    return { id: `rabbitmq-${Date.now()}` };
};

export default { add: addChunkJob };
