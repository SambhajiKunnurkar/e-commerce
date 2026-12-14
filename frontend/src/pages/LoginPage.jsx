import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await login(data.email, data.password);
      navigate('/');
    } catch (err) {
      const msg =
        err.response?.data?.errors?.detail ||
        err.response?.data?.detail ||
        'Invalid email or password';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E2DBD0] shadow-xs space-y-6">
        <div className="text-center space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
            Welcome Back
          </p>
          <h1 className="font-editorial text-4xl font-semibold">Sign In to KANSO</h1>
          <p className="text-xs text-[#141311]/60">
            Access your saved archive, shopping bag, and order history.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              {...register('email', { required: 'Email is required' })}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-[#C85A32] hover:underline font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password', { required: 'Password is required' })}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-[#141311]/45 hover:text-[#141311] cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-[#141311] text-[#FAF8F5] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#C85A32] disabled:opacity-40 transition cursor-pointer"
          >
            {submitting ? 'Signing In...' : 'Sign In'} <ArrowRight size={15} />
          </button>
        </form>

        <p className="text-center text-xs text-[#141311]/65">
          New to KANSO?{' '}
          <Link to="/register" className="font-semibold text-[#141311] underline underline-offset-4 hover:text-[#C85A32]">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}