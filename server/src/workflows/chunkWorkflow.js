import { StateGraph, END } from '@langchain/langgraph';
import { ChatOpenAI } from '@langchain/openai';
// import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import OpenAI from 'openai';
import cloudinary from '../config/cloudinary.js';
import stream from 'stream';

// Initialize models
const openAI = new ChatOpenAI({
    modelName: 'gpt-4o', // or gpt-3.5-turbo
    temperature: 0.7,
});

/*
const gemini = new ChatGoogleGenerativeAI({
    modelName: 'gemini-1.5-flash',
    temperature: 0.7,
});
*/

const openaiClient = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// Helper to upload buffer to Cloudinary
const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { folder: 'storyToComic' },
            (error, result) => {
                if (error) reject(error);
                else resolve(result.secure_url);
            }
        );
        const bufferStream = new stream.PassThrough();
        bufferStream.end(buffer);
        bufferStream.pipe(uploadStream);
    });
};

// Nodes

const summarizeChunk = async (state) => {
    console.log('Node: summarizeChunk');
    const { text } = state;
    const prompt = `Summarize the following text into a short comic book scene description (visual focus): \n\n${text}`;

    // Use Gemini for summarization (cheaper/faster) or OpenAI
    // const response = await gemini.invoke([new HumanMessage(prompt)]);
    console.log('Node: summarizeChunk - Invoking OpenAI');
    try {
        const response = await openAI.invoke([new HumanMessage(prompt)]);
        console.log('Node: summarizeChunk - OpenAI Response received');
        return { summary: response.content };
    } catch (e) {
        console.error('Node: summarizeChunk - Error', e);
        throw e;
    }
};

const createScenePrompt = async (state) => {
    console.log('Node: createScenePrompt');
    const { summary } = state;
    const prompt = `Create a detailed image generation prompt for a comic book panel based on this scene: "${summary}". 
  Style: American comic book style, thick black outlines, halftone patterns, vibrant flat colors, dynamic angle, speech bubble with text if dialogue is implied. 
  Negative Prompt: photorealistic, 3d render, blurry, watermark.
  Output ONLY the prompt text.`;

    const response = await openAI.invoke([new HumanMessage(prompt)]);
    return { imagePrompt: response.content };
};

const generateImage = async (state) => {
    console.log('Node: generateImage');
    const { imagePrompt } = state;

    try {
        const response = await openaiClient.images.generate({
            model: "dall-e-3",
            prompt: imagePrompt,
            n: 1,
            size: "1024x1024",
            response_format: "b64_json", // Get base64 to upload directly
        });

        const b64Json = response.data[0].b64_json;
        // Create a buffer from base64
        const buffer = Buffer.from(b64Json, 'base64');

        return { imageBuffer: buffer, isMock: false };
    } catch (error) {
        console.error("Image generation failed:", error);

        let errorMessage = "Generation Failed";
        if (error.code === 'content_policy_violation') {
            errorMessage = "Image generation blocked by safety filters.";
        }

        // Fallback to mock if generation fails, but pass error info
        const mockUrl = `https://placehold.co/600x400?text=${encodeURIComponent(errorMessage)}`;
        return { imageUrl: mockUrl, isMock: true, error: errorMessage };
    }
};

const uploadImage = async (state) => {
    console.log('Node: uploadImage');
    const { imageUrl, imageBuffer, isMock } = state;

    if (isMock) {
        return { finalImageUrl: imageUrl };
    }

    if (imageBuffer) {
        try {
            const uploadedUrl = await uploadToCloudinary(imageBuffer);
            return { finalImageUrl: uploadedUrl };
        } catch (error) {
            console.error("Upload failed:", error);
            // Fallback
            return { finalImageUrl: "https://placehold.co/600x400?text=Upload+Failed" };
        }
    }

    return { finalImageUrl: imageUrl };
};

// Graph definition
const workflow = new StateGraph({
    channels: {
        text: null,
        summary: null,
        imagePrompt: null,
        imageUrl: null,
        imageBuffer: null,
        finalImageUrl: null,
        finalImageUrl: null,
        isMock: null,
        error: null
    }
})
    .addNode('summarizeChunk', summarizeChunk)
    .addNode('createScenePrompt', createScenePrompt)
    .addNode('generateImage', generateImage)
    .addNode('uploadImage', uploadImage)
    .addEdge('summarizeChunk', 'createScenePrompt')
    .addEdge('createScenePrompt', 'generateImage')
    .addEdge('generateImage', 'uploadImage')
    .addEdge('uploadImage', END)
    .setEntryPoint('summarizeChunk');

const chunkWorkflow = workflow.compile();

export { chunkWorkflow };
