import { StateGraph, END } from '@langchain/langgraph';
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");
import fs from 'fs';

const loadPdf = async (state) => {
    console.log('Node: loadPdf');
    if (state.filePath && state.filePath.endsWith('.pdf')) {
        const dataBuffer = fs.readFileSync(state.filePath);
        const data = await pdf(dataBuffer);
        return { rawText: data.text };
    }
    return {};
};

const extractText = async (state) => {
    console.log('Node: extractText');
    if (!state.rawText) throw new Error("No text found to process");
    return {};
};

const chunkText = async (state) => {
    console.log('Node: chunkText');
    const words = state.rawText.split(/\s+/);
    const chunkSize = 200;
    const chunks = [];

    for (let i = 0; i < words.length; i += chunkSize) {
        chunks.push(words.slice(i, i + chunkSize).join(' '));
    }

    return { chunks };
};

const workflow = new StateGraph({
    channels: {
        filePath: null,
        rawText: null,
        chunks: null
    }
})
    .addNode('loadPdf', loadPdf)
    .addNode('extractText', extractText)
    .addNode('chunkText', chunkText)
    .addEdge('loadPdf', 'extractText')
    .addEdge('extractText', 'chunkText')
    .addEdge('chunkText', END)
    .setEntryPoint('loadPdf');

const storyWorkflow = workflow.compile();

export { storyWorkflow };
