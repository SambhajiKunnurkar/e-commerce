import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password');

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await registerUser(data);
      navigate('/');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      const firstError = apiErrors
        ? Object.values(apiErrors).flat()[0]
        : 'Registration failed. Please check your details.';
      toast.error(String(firstError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E2DBD0] shadow-xs space-y-6">
        <div className="text-center space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
            Membership
          </p>
          <h1 className="font-editorial text-4xl font-semibold">Create Account</h1>
          <p className="text-xs text-[#141311]/60">
            Join KANSO for faster dispatch, saved addresses, and early edition access.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              {...register('full_name', { required: 'Full name is required' })}
              placeholder="Aarav Sharma"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
            />
            {errors.full_name && (
              <p className="text-xs text-red-600 mt-1">{errors.full_name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              {...register('email', { required: 'Email is required' })}
              placeholder="aarav@example.com"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Phone (Optional)
            </label>
            <input
              type="text"
              {...register('phone')}
              placeholder="+91 98765 43210"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Minimum 8 characters required' },
              })}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
            />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Confirm Password
            </label>
            <input
              type="password"
              {...register('confirm_password', {
                required: 'Please confirm your password',
                validate: (val) => val === password || 'Passwords do not match',
              })}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm focus:outline-none focus:border-[#141311]"
            />
            {errors.confirm_password && (
              <p className="text-xs text-red-600 mt-1">{errors.confirm_password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-[#141311] text-[#FAF8F5] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#C85A32] disabled:opacity-40 transition cursor-pointer"
          >
            {submitting ? 'Creating Account...' : 'Create Account'} <ArrowRight size={15} />
          </button>
        </form>

        <p className="text-center text-xs text-[#141311]/65">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#141311] underline underline-offset-4 hover:text-[#C85A32]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}