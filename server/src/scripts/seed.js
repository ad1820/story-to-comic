import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import connectDB from '../config/db.js';

dotenv.config();
connectDB();

const seedData = async () => {
    try {
        await User.deleteMany();

        const user = await User.create({
            email: 'test@example.com',
            passwordHash: 'password123', // Will be hashed by pre-save hook
        });

        console.log('Data Imported!');
        console.log(`Test User: ${user.email} / password123`);
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

seedData();
