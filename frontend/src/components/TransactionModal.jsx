import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

const TransactionModal = ({ isOpen, onClose, onSubmit, categories, transactionToEdit }) => {
    const [formData, setFormData] = useState({
        amount: '',
        type: 'EXPENSE',
        categoryId: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (transactionToEdit) {
            setFormData({
                amount: transactionToEdit.amount,
                type: transactionToEdit.type,
                categoryId: transactionToEdit.categoryId._id || transactionToEdit.categoryId,
                date: new Date(transactionToEdit.date).toISOString().split('T')[0],
                description: transactionToEdit.description || ''
            });
        } else {
            setFormData({
                amount: '',
                type: 'EXPENSE',
                categoryId: '',
                date: new Date().toISOString().split('T')[0],
                description: ''
            });
        }
    }, [transactionToEdit, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        await onSubmit(formData, transactionToEdit?._id);
        setIsSubmitting(false);
        onClose();
    };

    const filteredCategories = categories.filter(c => c.type === formData.type);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Overlay */}
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="text-lg font-bold text-slate-900">
                        {transactionToEdit ? 'Edit Transaction' : 'New Transaction'}
                    </h3>
                    <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            type="button"
                            className={`py-2 px-4 rounded-xl border text-sm font-medium transition-colors ${formData.type === 'EXPENSE'
                                    ? 'bg-red-50 border-red-200 text-red-700'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                            onClick={() => setFormData({ ...formData, type: 'EXPENSE', categoryId: '' })}
                        >
                            Expense
                        </button>
                        <button
                            type="button"
                            className={`py-2 px-4 rounded-xl border text-sm font-medium transition-colors ${formData.type === 'INCOME'
                                    ? 'bg-green-50 border-green-200 text-green-700'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                            onClick={() => setFormData({ ...formData, type: 'INCOME', categoryId: '' })}
                        >
                            Income
                        </button>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Amount</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">$</span>
                            <input
                                type="number"
                                required
                                min="0.01"
                                step="0.01"
                                className="w-full pl-7 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-slate-50 focus:bg-white text-slate-900 transition-colors"
                                value={formData.amount}
                                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                            <select
                                required
                                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-slate-50 focus:bg-white text-slate-900 transition-colors"
                                value={formData.categoryId}
                                onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
                            >
                                <option value="" disabled>Select</option>
                                {filteredCategories.map(cat => (
                                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                            <input
                                type="date"
                                required
                                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-slate-50 focus:bg-white text-slate-900 transition-colors"
                                value={formData.date}
                                onChange={e => setFormData({ ...formData, date: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
                        <input
                            type="text"
                            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-slate-50 focus:bg-white text-slate-900 transition-colors"
                            placeholder="E.g., Groceries, Salary, etc."
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full flex justify-center py-2.5 px-4 rounded-xl shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Transaction'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TransactionModal;
