import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';

const StoryViewer = () => {
    const { id } = useParams();
    const { api } = useAuth();
    const [story, setStory] = useState(null);
    const [chunks, setChunks] = useState([]);
    const [progress, setProgress] = useState(null);
    const [polling, setPolling] = useState(true);

    const fetchStatus = async () => {
        try {
            const { data } = await api.get(`/story/status/${id}`);
            setProgress(data.progress);
            if (data.status === 'completed' || data.status === 'failed') {
                setPolling(false);
                fetchResult();
            }
        } catch (error) {
            console.error('Error fetching status:', error);
            setPolling(false);
        }
    };

    const fetchResult = async () => {
        try {
            const { data } = await api.get(`/story/result/${id}`);
            setStory(data.story);
            setChunks(data.chunks);
        } catch (error) {
            console.error('Error fetching result:', error);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(() => {
            if (polling) fetchStatus();
        }, 2000);
        return () => clearInterval(interval);
    }, [id, polling]);

    const handleRegenerate = async (chunkId) => {
        try {
            await api.post(`/story/chunk/${chunkId}/regenerate`);
            // Optimistic update or refetch
            setChunks(prev => prev.map(c => c._id === chunkId ? { ...c, status: 'pending' } : c));
            setPolling(true); // Restart polling to catch the update
        } catch (error) {
            alert('Regeneration failed');
        }
    };

    if (!progress && !story) return <div className="p-8 text-center">Loading...</div>;

    return (
        <div className="container mx-auto p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">{story?.title || 'Story Comic'}</h1>
                {progress && (
                    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                        <div className="flex justify-between mb-2 text-gray-200">
                            <span className="font-semibold">Status: {story?.status || (progress.percentage === 100 ? 'Completed' : 'Processing')}</span>
                            <span>{progress.percentage}%</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2.5">
                            <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${progress.percentage}%` }}></div>
                        </div>
                        <div className="mt-2 text-sm text-gray-400">
                            Completed: {progress.completed} | Failed: {progress.failed} | Total: {progress.total}
                        </div>
                    </div>
                )}
            </div>

            <div className="grid gap-8">
                {chunks.map((chunk) => (
                    <div key={chunk._id} className="bg-gray-800 p-6 rounded shadow-md flex flex-col md:flex-row gap-6 border border-gray-700">
                        <div className="flex-1">
                            <h3 className="font-bold text-lg mb-2 text-blue-400">Scene {chunk.index + 1}</h3>
                            <p className="text-gray-300 mb-4">{chunk.text}</p>
                            {/* Summary hidden as requested */}
                        </div>
                        <div className="flex-1 flex flex-col items-center justify-center bg-gray-900 rounded min-h-[300px] relative border border-gray-700">
                            {chunk.imageUrl ? (
                                <img src={chunk.imageUrl} alt={`Scene ${chunk.index + 1}`} className="max-w-full h-auto rounded shadow" />
                            ) : (
                                <div className="text-gray-500 flex flex-col items-center">
                                    {chunk.status === 'failed' ? (
                                        <div className="text-center">
                                            <span className="text-red-400 flex items-center gap-2 justify-center"><AlertCircle /> Generation Failed</span>
                                            {chunk.error && <p className="text-red-300 text-xs mt-1 max-w-[200px]">{chunk.error}</p>}
                                        </div>
                                    ) : (
                                        <span className="animate-pulse text-blue-400">Generating Image...</span>
                                    )}
                                </div>
                            )}

                            <div className="absolute top-2 right-2">
                                <button
                                    onClick={() => handleRegenerate(chunk._id)}
                                    className="p-2 bg-gray-700 rounded-full shadow hover:bg-gray-600 text-gray-300 transition-colors"
                                    title="Regenerate"
                                >
                                    <RefreshCw size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StoryViewer;
