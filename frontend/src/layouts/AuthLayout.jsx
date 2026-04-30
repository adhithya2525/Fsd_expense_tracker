import { Outlet } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';

const AuthLayout = () => {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row">

                {/* Left Side: Brand & Value Prop */}
                <div className="md:w-5/12 bg-primary-600 text-white p-10 flex flex-col justify-between hidden md:flex">
                    <div>
                        <div className="flex items-center gap-2 mb-12">
                            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                                <TrendingUp size={28} className="text-white" />
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight">SpendSmart</h1>
                        </div>
                        <h2 className="text-3xl font-medium leading-tight mb-4">
                            Take the guesswork out of your finances.
                        </h2>
                        <p className="text-primary-100 text-lg">
                            Track multi-category expenses, visualize your spending patterns, and save for what matters most.
                        </p>
                    </div>

                    <div className="flex -space-x-3">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className={`w-10 h-10 rounded-full bg-primary-${i}00 border-2 border-primary-600 flex items-center justify-center overflow-hidden`}>
                                <img src={`https://i.pravatar.cc/100?img=${10 + i}`} alt="user" className="w-full h-full object-cover" />
                            </div>
                        ))}
                        <div className="w-10 h-10 rounded-full bg-white/20 border-2 border-primary-600 flex items-center justify-center text-xs font-medium backdrop-blur-sm">
                            +2k
                        </div>
                    </div>
                </div>

                {/* Right Side: Rendered Route */}
                <div className="w-full md:w-7/12 p-8 md:p-12 lg:p-16 flex items-center">
                    <Outlet />
                </div>

            </div>
        </div>
    );
};

export default AuthLayout;
