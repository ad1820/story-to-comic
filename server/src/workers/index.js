import storyWorker from './storyWorker.js';
import chunkWorker from './chunkWorker.js';
import connectDB from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();
connectDB();

console.log('Starting RabbitMQ Workers...');

const startWorkers = async () => {
    try {
        await storyWorker.start();
        await chunkWorker.start();
    } catch (error) {
        console.error('Error starting workers:', error);
    }
};

startWorkers();
