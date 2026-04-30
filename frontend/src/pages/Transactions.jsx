import { useState, useEffect, useContext } from 'react';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { AuthContext } from '../context/AuthContext';
import TransactionModal from '../components/TransactionModal';
import { format } from 'date-fns';
import {
    Plus,
    Trash2,
    Edit2,
    Loader2,
    AlertCircle,
    ArrowUpRight,
    ArrowDownRight,
    Receipt
} from 'lucide-react';

const Transactions = () => {
    const { accessToken, setAccessToken } = useContext(AuthContext);
    const axiosPrivate = useAxiosPrivate(accessToken, setAccessToken);

    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Pagination State
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);

    // Initial Fetch Categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await axiosPrivate.get('/categories');
                setCategories(res.data.data.categories);
            } catch (err) {
                console.error("Failed fetching categories", err);
            }
        };
        fetchCategories();
    }, [axiosPrivate]);

    // Fetch Transactions whenever page changes
    const fetchTransactions = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axiosPrivate.get(`/transactions?page=${page}&limit=${limit}`);
            setTransactions(res.data.data.transactions);
            setTotalPages(res.data.pagination.pages);
        } catch (err) {
            setError('Failed to load transactions.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, axiosPrivate]);

    const handleOpenModal = (transaction = null) => {
        setEditingTransaction(transaction);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this transaction?")) {
            try {
                await axiosPrivate.delete(`/transactions/${id}`);
                fetchTransactions(); // Refresh
            } catch (err) {
                alert("Delete failed");
            }
        }
    };

    const handleModalSubmit = async (formData, id) => {
        try {
            if (id) {
                await axiosPrivate.put(`/transactions/${id}`, formData);
            } else {
                await axiosPrivate.post('/transactions', formData);
            }
            fetchTransactions(); // Refresh list to get pagination matching correctly
        } catch (err) {
            alert("Submission failed");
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
                    <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
                    <p className="text-slate-500 mt-1">Manage all your financial activity here.</p>
                </div>

                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
                >
                    <Plus size={18} />
                    New Transaction
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {/* Transactions Table/List */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
                {loading && transactions.length === 0 ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                            <Receipt size={32} className="text-slate-400" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900">No transactions found</h3>
                        <p className="text-slate-500 mt-1">Get started by creating a new transaction.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    <th className="py-3 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Details</th>
                                    <th className="py-3 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Date</th>
                                    <th className="py-3 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                                    <th className="py-3 px-6 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {transactions.map((t) => (
                                    <tr key={t._id} className="hover:bg-slate-50 transition-colors">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 border"
                                                    style={{ backgroundColor: `${t.categoryId?.color || '#3b82f6'}20`, borderColor: `${t.categoryId?.color || '#3b82f6'}40`, color: t.categoryId?.color || '#3b82f6' }}
                                                >
                                                    {t.type === 'INCOME' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-900">{t.categoryId?.name || 'Uncategorized'}</p>
                                                    <p className="text-sm text-slate-500 truncate max-w-[150px] sm:max-w-xs ">{t.description || 'No description'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-600 hidden sm:table-cell">
                                            {format(new Date(t.date), 'MMM dd, yyyy')}
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`font-semibold ${t.type === 'INCOME' ? 'text-green-600' : 'text-slate-900'}`}>
                                                {t.type === 'INCOME' ? '+' : '-'}{formatCurrency(t.amount)}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleOpenModal(t)}
                                                    className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(t._id)}
                                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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
                    <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
                        <p className="text-sm text-slate-600">
                            Page <span className="font-medium">{page}</span> of <span className="font-medium">{totalPages}</span>
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                disabled={page === 1}
                                onClick={() => setPage(p => p - 1)}
                                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
                            >
                                Previous
                            </button>
                            <button
                                disabled={page === totalPages}
                                onClick={() => setPage(p => p + 1)}
                                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <TransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleModalSubmit}
                categories={categories}
                transactionToEdit={editingTransaction}
            />
        </div>
    );
};

export default Transactions;
