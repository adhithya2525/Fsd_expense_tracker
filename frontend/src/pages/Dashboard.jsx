import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { AuthContext } from '../context/AuthContext';
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import {
    ArrowUpRight,
    ArrowDownRight,
    Wallet,
    Loader2,
    AlertCircle,
    Receipt,
    TrendingDown,
    Target
} from 'lucide-react';
import { startOfMonth, endOfMonth, format } from 'date-fns';

export default function Dashboard() {
    const { user, accessToken, setAccessToken } = useContext(AuthContext);
    const axiosPrivate = useAxiosPrivate(accessToken, setAccessToken);

    const [analytics, setAnalytics] = useState(null);
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const [dateRange] = useState({
        startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
        endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
    });

    useEffect(() => {
        let isMounted = true;
        const fetchDashboardData = async () => {
            setLoading(true);
            setError(null);
            try {
                const [analyticsRes, budgetsRes, catsRes] = await Promise.all([
                    axiosPrivate.get(`/analytics/summary?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`),
                    axiosPrivate.get(`/budgets?month=${currentMonth}&year=${currentYear}`),
                    axiosPrivate.get(`/users/categories`)
                ]);

                if (isMounted) {
                    // Map category colors efficiently
                    const catsColors = catsRes.data.data.categories.reduce((acc, curr) => {
                        acc[curr.name] = curr.color;
                        return acc;
                    }, {});
                    setCategories(catsColors);

                    // Apply colors to analytics categories
                    const coloredAnalytics = {
                        ...analyticsRes.data.data,
                        categorySummary: analyticsRes.data.data.categorySummary.map(cat => ({
                            ...cat,
                            color: catsColors[cat.name] || '#94a3b8' // Fallback slate
                        }))
                    };
                    setAnalytics(coloredAnalytics);
                    setBudgets(budgetsRes.data.data.budgets);
                }
            } catch (err) {
                if (isMounted) {
                    setError('Failed to load comprehensive dashboard data.');
                    console.error(err);
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        if (user) {
            fetchDashboardData();
        }

        return () => { isMounted = false; };
    }, [dateRange, currentMonth, currentYear, axiosPrivate, user]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
    };

    if (loading && !analytics) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Overview</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Hello {user?.name?.split(' ')[0]}, here's what's happening this month.</p>
                </div>

                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 shadow-sm">
                    {format(new Date(dateRange.startDate), 'MMM d, yyyy')} - {format(new Date(dateRange.endDate), 'MMM d, yyyy')}
                </div>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {/* KPI Headline */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Total Expense Summary */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col pt-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-lg shrink-0">
                            <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">Total Expense</p>
                    </div>
                    <h2 className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 mb-1">{formatCurrency(analytics?.totalExpense || 0)}</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Total accumulated for the current period.</p>
                </div>

                {/* Budget Aggregate Progress (Top Level summary of active budgets) */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:col-span-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                        <Target className="text-primary-600 dark:text-primary-400 w-5 h-5" />
                        Active Budget Tracking ({budgets.length})
                    </h3>

                    {budgets.length === 0 ? (
                        <div className="flex h-24 items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                            <p className="text-slate-500 dark:text-slate-400 text-sm">No budgets configured this month. Go to <Link to="/budgets" className="text-primary-600 hover:underline">Budgets</Link> to set limits.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {budgets.slice(0, 3).map(b => (
                                <div key={b._id}>
                                    <div className="flex justify-between items-baseline mb-1">
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{b.category}</span>
                                        <span className="text-xs font-semibold text-slate-500">{formatCurrency(b.spent)} / {formatCurrency(b.limit)}</span>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden flex">
                                        <div
                                            className={`h-2 rounded-full transition-all duration-500 ${b.isExceeded ? 'bg-red-500' : b.isWarning ? 'bg-amber-500' : 'bg-primary-500'}`}
                                            style={{ width: `${b.progress}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                            {budgets.length > 3 && (
                                <Link to="/budgets" className="text-sm text-primary-600 dark:text-primary-400 hover:underline block mt-2 font-medium">View all {budgets.length} budgets →</Link>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Pie Chart */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6 font-display">Category Breakdown</h3>

                    {analytics?.categorySummary?.length > 0 ? (
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={analytics.categorySummary}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={100}
                                        paddingAngle={2}
                                        dataKey="value"
                                    >
                                        {analytics.categorySummary.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        formatter={(value) => formatCurrency(value)}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'rgba(255,255,255,0.95)' }}
                                        itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                                    />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-[300px] flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                            <PieChart className="w-16 h-16 mb-4 opacity-20" />
                            <p>No categorised data.</p>
                        </div>
                    )}
                </div>

                {/* 6-Month History Bar Chart */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6 font-display">6-Month Trend</h3>

                    {analytics?.monthlySummary?.length > 0 ? (
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={analytics.monthlySummary}
                                    margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#CBD5E1" opacity={0.4} />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                                    <YAxis hide />
                                    <RechartsTooltip
                                        cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                                        formatter={(value) => formatCurrency(value)}
                                        contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#0f172a', color: '#fff' }}
                                        itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                                    />
                                    <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={50} fill="#3b82f6" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-[300px] flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                            <BarChart className="w-16 h-16 mb-4 opacity-20" />
                            <p>No historical data to visualize.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Expenses Ledger Snippet */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">Recent Expenses</h3>
                    <Link to="/expenses" className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">View All</Link>
                </div>

                {analytics?.recentExpenses?.length > 0 ? (
                    <div className="divide-y divide-slate-100 dark:divide-slate-700">
                        {analytics.recentExpenses.map((exp) => (
                            <div key={exp._id} className="py-4 flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <div
                                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm"
                                        style={{ backgroundColor: `${categories[exp.category] || '#94a3b8'}20`, color: categories[exp.category] || '#94a3b8' }}
                                    >
                                        <Receipt size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate max-w-[150px] sm:max-w-xs">{exp.title}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{exp.category} • {format(new Date(exp.date), 'MMM dd')}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{formatCurrency(exp.amount)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400 py-4">No recent activity found. Create your first expense to see it here.</p>
                )}
            </div>

        </div>
    );
}
