import { useState, useEffect, useContext } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { AuthContext } from '../context/AuthContext';
import {
    KeyRound,
    Tags,
    Loader2,
    Trash2,
    AlertCircle,
    CheckCircle2,
    Plus
} from 'lucide-react';

export default function Settings() {
    const { accessToken, setAccessToken, user } = useContext(AuthContext);
    const axiosPrivate = useAxiosPrivate(accessToken, setAccessToken);

    // Password State
    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [passError, setPassError] = useState('');
    const [passSuccess, setPassSuccess] = useState('');
    const [isUpdatingPass, setIsUpdatingPass] = useState(false);

    // Categories State
    const [categories, setCategories] = useState([]);
    const [newCatName, setNewCatName] = useState('');
    const [newCatColor, setNewCatColor] = useState('#3b82f6');
    const [catError, setCatError] = useState('');
    const [loadingCats, setLoadingCats] = useState(true);
    const [isAddingCat, setIsAddingCat] = useState(false);

    useEffect(() => {
        fetchCategories();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [axiosPrivate]);

    const fetchCategories = async () => {
        setLoadingCats(true);
        try {
            const res = await axiosPrivate.get('/users/categories');
            setCategories(res.data.data.categories);
        } catch (err) {
            setCatError('Failed to load categories');
        } finally {
            setLoadingCats(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPassError('');
        setPassSuccess('');

        if (passwords.newPassword.length < 8) {
            return setPassError('New password must be at least 8 characters long');
        }
        if (passwords.newPassword !== passwords.confirmPassword) {
            return setPassError('New passwords do not match');
        }

        setIsUpdatingPass(true);
        try {
            await axiosPrivate.put('/users/update-password', {
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword
            });
            setPassSuccess('Password updated successfully');
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setPassError(err.response?.data?.message || 'Failed to update password');
        } finally {
            setIsUpdatingPass(false);
        }
    };

    const handleAddCategory = async (e) => {
        e.preventDefault();
        setCatError('');
        setIsAddingCat(true);

        try {
            await axiosPrivate.post('/users/categories', {
                name: newCatName,
                color: newCatColor
            });
            setNewCatName('');
            fetchCategories();
        } catch (err) {
            setCatError(err.response?.data?.message || 'Failed to add category');
        } finally {
            setIsAddingCat(false);
        }
    };

    const handleDeleteCategory = async (id) => {
        if (window.confirm("Delete this category? Associated expenses are NOT deleted, but may display 'Unknown' category if hard-linked by name.")) {
            try {
                await axiosPrivate.delete(`/users/categories/${id}`);
                fetchCategories();
            } catch (err) {
                setCatError(err.response?.data?.message || 'Failed to delete category');
            }
        }
    };

    const colorOptions = [
        '#f87171', '#fb923c', '#fbbf24', '#facc15', '#a3e635', '#4ade80', '#34d399',
        '#2dd4bf', '#38bdf8', '#60a5fa', '#818cf8', '#a78bfa', '#c084fc', '#e879f9', '#f472b6', '#fb7185'
    ];

    return (
        <div className="space-y-6 max-w-4xl">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Settings</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your account preferences and customize your tracker.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Security Section */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                        <KeyRound className="text-slate-400" size={20} />
                        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Security</h2>
                    </div>

                    <form className="p-6 space-y-4" onSubmit={handlePasswordSubmit}>
                        {passError && (
                            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm flex items-start gap-2">
                                <AlertCircle className="shrink-0 w-4 h-4 mt-0.5" />
                                {passError}
                            </div>
                        )}
                        {passSuccess && (
                            <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm flex items-start gap-2">
                                <CheckCircle2 className="shrink-0 w-4 h-4 mt-0.5" />
                                {passSuccess}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current Password</label>
                            <input
                                type="password"
                                required
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                                value={passwords.currentPassword}
                                onChange={e => setPasswords({ ...passwords, currentPassword: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                            <input
                                type="password"
                                required
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                                value={passwords.newPassword}
                                onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm New Password</label>
                            <input
                                type="password"
                                required
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                                value={passwords.confirmPassword}
                                onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isUpdatingPass}
                            className="mt-4 w-full flex justify-center py-2 px-4 rounded-xl shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isUpdatingPass ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Password'}
                        </button>
                    </form>
                </div>

                {/* Categories Manager */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col h-[500px]">
                    <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 shrink-0">
                        <Tags className="text-slate-400" size={20} />
                        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Manage Categories</h2>
                    </div>

                    <div className="p-6 border-b border-slate-100 dark:border-slate-700 shrink-0">
                        <form onSubmit={handleAddCategory} className="flex gap-2">
                            <input
                                type="text"
                                required
                                placeholder="New category name"
                                className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-colors text-sm"
                                value={newCatName}
                                onChange={e => setNewCatName(e.target.value)}
                            />
                            <div className="relative group">
                                <button type="button" className="w-10 h-10 rounded-xl border border-slate-300 dark:border-slate-600 cursor-pointer transition-transform hover:scale-105" style={{ backgroundColor: newCatColor }} />
                                <div className="absolute top-12 right-0 hidden group-hover:grid grid-cols-4 gap-1 p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-10 w-[140px]">
                                    {colorOptions.map(color => (
                                        <button key={color} type="button" onClick={() => setNewCatColor(color)} className="w-6 h-6 rounded-md hover:scale-110 transition-transform cursor-pointer" style={{ backgroundColor: color }} />
                                    ))}
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={isAddingCat}
                                className="w-10 h-10 flex justify-center items-center rounded-xl shadow-sm text-white bg-primary-600 hover:bg-primary-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shrink-0"
                            >
                                {isAddingCat ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus size={18} />}
                            </button>
                        </form>
                        {catError && <p className="text-red-500 text-xs mt-2">{catError}</p>}
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        {loadingCats ? (
                            <div className="flex justify-center p-6"><Loader2 className="w-6 h-6 animate-spin text-primary-600" /></div>
                        ) : categories.length === 0 ? (
                            <p className="text-center text-slate-500 dark:text-slate-400 text-sm mt-4">No categories added yet.</p>
                        ) : (
                            categories.map(cat => (
                                <div key={cat._id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700 group hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }}></div>
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{cat.name}</span>
                                        {cat.isDefault && <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full">Default</span>}
                                    </div>
                                    {!cat.isDefault && (
                                        <button
                                            onClick={() => handleDeleteCategory(cat._id)}
                                            className="text-slate-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all p-1"
                                            title="Delete category"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
