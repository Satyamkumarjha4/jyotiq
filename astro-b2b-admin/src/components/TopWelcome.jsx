import { LogOut, Star } from 'lucide-react';
import React from 'react'
import { useAuth } from '../context/AuthContext';
import { useAdminUser } from '../contexts/AdminUserContext';

const TopWelcome = () => {
    const { user, logout } = useAdminUser();
    return (
        <div className="bg-gray-100">
            <nav className="bg-white shadow-sm">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <Star className="w-8 h-8 text-indigo-600" />
                            <span className="ml-2 text-xl font-bold">Astrology AI</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-gray-700">Welcome, {user.name}</span>
                            <button
                                onClick={logout}
                                className="flex items-center px-3 py-2 rounded-md text-gray-600 hover:bg-gray-100"
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>
        </div>
    )
}

export default TopWelcome;