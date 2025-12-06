import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="bg-gray-800 shadow-md p-4 border-b border-gray-700">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-xl font-bold text-blue-400">StoryToComic</Link>
                <div className="space-x-4">
                    {user || localStorage.getItem('token') ? (
                        <>
                            <Link to="/upload" className="text-gray-300 hover:text-blue-400">New Story</Link>
                            <button onClick={logout} className="text-red-400 hover:text-red-300">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-gray-300 hover:text-blue-400">Login</Link>
                            <Link to="/register" className="text-gray-300 hover:text-blue-400">Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
