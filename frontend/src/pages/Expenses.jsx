import { useState, useEffect, useContext } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { AuthContext } from '../context/AuthContext';
import ExpenseModal from '../components/ExpenseModal';
import { format } from 'date-fns';
import {
    Plus,
    Trash2,
    Edit2,
    Loader2,
    AlertCircle,
    Receipt,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

export default function Expenses() {
    const { accessToken, setAccessToken } = useContext(AuthContext);
    const axiosPrivate = useAxiosPrivate(accessToken, setAccessToken);

    const [expenses, setExpenses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filtering & Pagination State
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const limit = 10;

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);

    // Initial Fetch Categories based on new Settings architecture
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

    // Fetch Expenses with applied filters
    const fetchExpenses = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = `/expenses?page=${page}&limit=${limit}`;
            if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
            if (selectedCategory) url += `&category=${encodeURIComponent(selectedCategory)}`;

            const res = await axiosPrivate.get(url);
            setExpenses(res.data.data.expenses);
            setTotalPages(res.data.pagination.pages);
        } catch (err) {
            setError('Failed to load expenses.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Debounce search input
        const timeoutId = setTimeout(() => {
            fetchExpenses();
        }, 300);
        return () => clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, searchTerm, selectedCategory, axiosPrivate]);

    const handleOpenModal = (expense = null) => {
        setEditingExpense(expense);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this expense?")) {
            try {
                await axiosPrivate.delete(`/expenses/${id}`);
                fetchExpenses(); // Refresh
            } catch (err) {
                alert("Delete failed");
            }
        }
    };

    const handleModalSubmit = async (formData, id) => {
        try {
            if (id) {
                await axiosPrivate.put(`/expenses/${id}`, formData);
            } else {
                await axiosPrivate.post('/expenses', formData);
            }
            fetchExpenses(); // Refresh
        } catch (err) {
            alert("Submission failed: " + (err.response?.data?.message || err.message));
            throw err;
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Expenses</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and track your spending history.</p>
                </div>

                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
                >
                    <Plus size={18} />
                    New Expense
                </button>
            </div>

            {/* Filters Area */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search expenses by title..."
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-primary-500 focus:border-primary-500 text-slate-900 dark:text-slate-100 placeholder-slate-400"
                    />
                </div>
                <div className="relative min-w-[200px]">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 pointer-events-none" />
                    <select
                        value={selectedCategory}
                        onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
                        className="w-full pl-10 pr-8 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-primary-500 focus:border-primary-500 text-slate-900 dark:text-slate-100 appearance-none"
                    >
                        <option value="">All Categories</option>
                        {categories.map(c => (
                            <option key={c._id} value={c.name}>{c.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {/* Table Area */}
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-2xl overflow-hidden">
                {loading && expenses.length === 0 ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
                    </div>
                ) : expenses.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100 dark:border-slate-600">
                            <Receipt size={32} className="text-slate-400" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100">No expenses found</h3>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Check your active filters or create a new expense to get started.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                                    <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Title</th>
                                    <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden sm:table-cell">Category</th>
                                    <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden md:table-cell">Date</th>
                                    <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Amount</th>
                                    <th className="py-3 px-6 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                                {expenses.map((exp) => (
                                    <tr key={exp._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                        <td className="py-4 px-6">
                                            <p className="font-medium text-slate-900 dark:text-slate-100">{exp.title}</p>
                                            {exp.notes && (
                                                <p className="text-sm text-slate-500 dark:text-slate-400 truncate max-w-[200px]">{exp.notes}</p>
                                            )}
                                        </td>
                                        <td className="py-4 px-6 hidden sm:table-cell">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300">
                                                {exp.category}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-400 hidden md:table-cell">
                                            {format(new Date(exp.date), 'MMM dd, yyyy')}
                                        </td>
                                        <td className="py-4 px-6 font-semibold text-slate-900 dark:text-slate-100">
                                            {formatCurrency(exp.amount)}
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleOpenModal(exp)}
                                                    className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(exp._id)}
                                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Page <span className="font-medium">{page}</span> of <span className="font-medium">{totalPages}</span>
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                disabled={page === 1}
                                onClick={() => setPage(p => p - 1)}
                                className="p-1.5 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-50 transition-colors bg-transparent"
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <button
                                disabled={page === totalPages}
                                onClick={() => setPage(p => p + 1)}
                                className="p-1.5 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-50 transition-colors bg-transparent"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <ExpenseModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleModalSubmit}
                categories={categories}
                expenseToEdit={editingExpense}
            />
        </div>
    );
}
