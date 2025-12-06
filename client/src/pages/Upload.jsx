import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Upload = () => {
    const { register, handleSubmit, watch, formState: { errors } } = useForm();
    const { api } = useAuth();
    const navigate = useNavigate();
    const [uploading, setUploading] = useState(false);

    const onSubmit = async (data) => {
        setUploading(true);
        const formData = new FormData();
        if (data.text) formData.append('text', data.text);
        if (data.file && data.file[0]) formData.append('file', data.file[0]);

        try {
            const response = await api.post('/story/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            navigate(`/story/${response.data._id}`);
        } catch (error) {
            alert('Upload failed: ' + (error.response?.data?.message || error.message));
        } finally {
            setUploading(false);
        }
    };

    const file = watch('file');
    const text = watch('text');

    return (
        <div className="container mx-auto p-8">
            <h2 className="text-3xl font-bold mb-6 text-white">Create New Comic Story</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="bg-gray-800 p-6 rounded shadow-md max-w-2xl mx-auto border border-gray-700">
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Paste Story Text</label>
                    <textarea
                        {...register('text')}
                        rows="6"
                        className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white placeholder-gray-400"
                        placeholder="Once upon a time..."
                    ></textarea>
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Or Upload PDF/Text File</label>
                    <input
                        type="file"
                        {...register('file')}
                        accept=".pdf,.txt"
                        className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                    />
                </div>

                {!text && (!file || file.length === 0) && (
                    <p className="text-red-400 text-sm mb-4">Please provide either text or a file.</p>
                )}

                <button
                    type="submit"
                    disabled={uploading || (!text && (!file || file.length === 0))}
                    className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 transition disabled:bg-gray-400"
                >
                    {uploading ? 'Uploading...' : 'Generate Comic'}
                </button>
            </form>
        </div>
    );
};

export default Upload;
