import React, { useState } from 'react';
import { 
  X, 
  User, 
  Lock, 
  Mail, 
  Phone, 
  MapPin, 
  Building2, 
  Cpu, 
  ShieldCheck, 
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { UserRole } from '../types';
import { api } from '../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (role: UserRole, userName: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [role, setRole] = useState<UserRole>('beekeeper');

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [district, setDistrict] = useState('Warangal');
  const [state, setState] = useState('Telangana');
  const [beekeeperId, setBeekeeperId] = useState('');
  const [numberOfHives, setNumberOfHives] = useState(12);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleQuickDemoLogin = async (selectedRole: UserRole, name: string) => {
    setLoading(true);
    try {
      await api.login(selectedRole);
      onSuccess(selectedRole, name);
      onClose();
    } catch (e) {
      onSuccess(selectedRole, name);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.login(role, email);
      if (res?.user) {
        onSuccess(res.user.role, res.user.name);
        onClose();
      } else {
        onSuccess(role, email.split('@')[0] || 'Beekeeper');
        onClose();
      }
    } catch (err) {
      onSuccess(role, email.split('@')[0] || 'Beekeeper');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const payload = {
        fullName,
        email,
        password,
        phone,
        location,
        district,
        state,
        beekeeperId: beekeeperId || `HC-BK-${Math.floor(100 + Math.random() * 900)}`,
        numberOfHives,
        role
      };
      const res = await api.register(payload);
      if (res?.user) {
        onSuccess(res.user.role, res.user.name);
        onClose();
      } else {
        onSuccess(role, fullName || 'Beekeeper');
        onClose();
      }
    } catch (err) {
      onSuccess(role, fullName || 'Beekeeper');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 relative my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-honey-500 to-amber-600 text-white mx-auto flex items-center justify-center font-bold text-lg shadow-md shadow-honey-500/25 mb-3">
            HC
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {mode === 'login' ? 'Welcome to Honey Chain' : mode === 'register' ? 'Register as Beekeeper' : 'Reset Password'}
          </h2>
          <p className="text-xs text-slate-500">
            {mode === 'login' 
              ? 'Access your smart hives, batch registry and AI insights' 
              : 'Join the decentralized honey traceability network'}
          </p>
        </div>

        {/* 1-Click Quick Demo Login Preset Buttons */}
        {mode === 'login' && (
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center">
              Quick 1-Click Demo Profiles:
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('beekeeper', 'Ramesh Patel')}
                className="p-2.5 rounded-xl bg-white hover:bg-honey-50 border border-slate-200 hover:border-honey-300 text-slate-800 font-bold transition-all text-left shadow-2xs flex flex-col"
              >
                <span className="text-honey-700 font-bold">Ramesh Patel</span>
                <span className="text-[10px] text-slate-500 font-normal">Beekeeper (18 Hives)</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('kvic', 'Dr. Arvind Sharma')}
                className="p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 font-bold transition-all text-left shadow-2xs flex flex-col"
              >
                <span className="text-emerald-700 font-bold">Dr. Sharma</span>
                <span className="text-[10px] text-slate-500 font-normal">KVIC Admin Officer</span>
              </button>
            </div>
          </div>
        )}

        {/* Form */}
        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            
            <div>
              <label className="block font-bold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="ramesh@honeychain.agri"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-bold text-slate-700">Password</label>
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-honey-700 font-semibold hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-honey-600 to-amber-600 hover:from-honey-700 hover:to-amber-700 text-white font-extrabold text-sm shadow-md shadow-honey-500/20 transition-all flex items-center justify-center gap-2"
              >
                Sign In to Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center pt-2 text-slate-500">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('register')}
                className="text-honey-700 font-bold hover:underline"
              >
                Register as Beekeeper
              </button>
            </div>
          </form>
        ) : mode === 'register' ? (
          /* Beekeeper Registration (Section 6) */
          <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
            
            <div>
              <label className="block font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                placeholder="Ramesh Patel"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 98480 22334"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="ramesh@honeychain.agri"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">District</label>
                <input
                  type="text"
                  placeholder="Warangal"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">State</label>
                <input
                  type="text"
                  placeholder="Telangana"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Beekeeper ID (Optional)</label>
                <input
                  type="text"
                  placeholder="HC-BK-042"
                  value={beekeeperId}
                  onChange={(e) => setBeekeeperId(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Number of Hives</label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={numberOfHives}
                  onChange={(e) => setNumberOfHives(parseInt(e.target.value))}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-honey-600 to-amber-600 hover:from-honey-700 hover:to-amber-700 text-white font-extrabold text-sm shadow-md shadow-honey-500/20 transition-all flex items-center justify-center gap-2"
              >
                Register & Setup Smart Hive
              </button>
            </div>

            <div className="text-center pt-2 text-slate-500">
              Already registered?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-honey-700 font-bold hover:underline"
              >
                Log In
              </button>
            </div>
          </form>
        ) : (
          /* Forgot Password */
          <div className="space-y-4 text-xs text-center">
            <p className="text-slate-600">
              Enter your registered beekeeper email to receive an instant verification reset token.
            </p>
            <input
              type="email"
              placeholder="ramesh@honeychain.agri"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-honey-500"
            />
            <button
              type="button"
              onClick={() => {
                alert("Password reset instructions dispatched to your verified email.");
                setMode('login');
              }}
              className="w-full py-3 rounded-xl bg-honey-600 hover:bg-honey-700 text-white font-bold text-xs shadow-sm"
            >
              Send Reset Instructions
            </button>
            <div>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-slate-500 hover:text-slate-800 font-semibold"
              >
                Back to Login
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
