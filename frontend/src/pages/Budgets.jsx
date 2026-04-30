import { useState, useEffect, useContext } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { AuthContext } from '../context/AuthContext';
import BudgetModal from '../components/BudgetModal';
import {
    Plus,
    Trash2,
    Loader2,
    AlertCircle,
    Target,
    Search,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

export default function Budgets() {
    const { accessToken, setAccessToken } = useContext(AuthContext);
    const axiosPrivate = useAxiosPrivate(accessToken, setAccessToken);

    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Date State for fetching budgets
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [validationError, setValidationError] = useState('');

    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    // Fetch Categories for modal dropdown
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await axiosPrivate.get('/users/categories');
                setCategories(res.data.data.categories);
            } catch (err) {
                console.error("Failed fetching categories", err);
            }
        };
        fetchCategories();
    }, [axiosPrivate]);

    // Fetch Budgets with aggregate progress
    const fetchBudgets = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axiosPrivate.get(`/budgets?month=${currentMonth}&year=${currentYear}`);
            setBudgets(res.data.data.budgets);
        } catch (err) {
            setError('Failed to load budgets.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBudgets();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentMonth, currentYear, axiosPrivate]);

    const handlePrevMonth = () => {
        if (currentMonth === 1) {
            setCurrentMonth(12);
            setCurrentYear(y => y - 1);
        } else {
            setCurrentMonth(m => m - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 12) {
            setCurrentMonth(1);
            setCurrentYear(y => y + 1);
        } else {
            setCurrentMonth(m => m + 1);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to remove this budget limit?")) {
            try {
                await axiosPrivate.delete(`/budgets/${id}`);
                fetchBudgets(); // Refresh
            } catch (err) {
                alert("Delete failed");
            }
        }
    };

    const handleModalSubmit = async (formData) => {
        setValidationError('');
        try {
            await axiosPrivate.post('/budgets', formData);
            fetchBudgets(); // Refresh on successful creation
            setIsModalOpen(false);
        } catch (err) {
            setValidationError(err.response?.data?.message || err.message);
            throw err; // Stop modal closure if error
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Budgets</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Set limits and track your monthly spending targets.</p>
                </div>

                <button
                    onClick={() => { setValidationError(''); setIsModalOpen(true); }}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm shrink-0"
                >
                    <Plus size={18} />
                    Set Budget
                </button>
            </div>

            {/* Month Navigator */}
            <div className="flex items-center justify-between bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
                <button onClick={handlePrevMonth} className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                    <ChevronLeft size={24} />
                </button>
                <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {months[currentMonth - 1]} {currentYear}
                </span>
                <button onClick={handleNextMonth} className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                    <ChevronRight size={24} />
                </button>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {/* Budgets Grid */}
            {loading ? (
                <div className="flex justify-center p-12 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
                </div>
            ) : budgets.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100 dark:border-slate-600">
                        <Target size={32} className="text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100">No budgets set</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">You haven't set any limits for {months[currentMonth - 1]} {currentYear}.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {budgets.map((b) => (
                        <div key={b._id} className="relative bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                            <button
                                onClick={() => handleDelete(b._id)}
                                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                title="Remove Budget Target"
                            >
                                <Trash2 size={16} />
                            </button>

                            <div className="mb-4 pr-8">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300 mb-2">
                                    {b.category}
                                </span>
                                <div className="flex items-baseline gap-2">
                                    <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{formatCurrency(b.spent)}</h3>
                                    <span className="text-sm text-slate-500 dark:text-slate-400">/ {formatCurrency(b.limit)}</span>
                                </div>
                            </div>

                            <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 mb-2 overflow-hidden shadow-inner flex">
                                <div
                                    className={`h-2.5 rounded-full transition-all duration-500 ${b.isExceeded ? 'bg-red-500' :
                                            b.isWarning ? 'bg-amber-500' :
                                                'bg-primary-500'
                                        }`}
                                    style={{ width: `${b.progress}%` }}
                                ></div>
                                {/* Visual indicator of overage inside the bar boundary */}
                                {b.progress > 100 && (
                                    <div className="bg-red-700 h-2.5" style={{ width: `${Math.min(b.progress - 100, 100)}%` }}></div>
                                )}
                            </div>

                            <div className="flex justify-between text-xs font-semibold">
                                <span className={`
                  ${b.isExceeded ? 'text-red-600 dark:text-red-400' :
                                        b.isWarning ? 'text-amber-600 dark:text-amber-400' :
                                            'text-slate-500 dark:text-slate-400'}
                `}>
                                    {b.progress}% Used
                                </span>

                                {b.isExceeded ? (
                                    <span className="text-red-600 dark:text-red-400">
                                        {formatCurrency(b.spent - b.limit)} Over
                                    </span>
                                ) : (
                                    <span className="text-slate-500 dark:text-slate-400">
                                        {formatCurrency(b.limit - b.spent)} Left
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <BudgetModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleModalSubmit}
                categories={categories}
                validationError={validationError}
            />
        </div>
    );
}
