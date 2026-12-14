import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password/', { email });
      setSent(true);
      toast.success('Reset instructions dispatched');
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="p-8 rounded-3xl bg-white border border-[#E2DBD0] space-y-5">
        <h1 className="font-editorial text-3xl font-semibold">Reset Password</h1>
        {sent ? (
          <div className="space-y-4">
            <p className="text-sm text-[#141311]/75">
              If an account exists for <strong>{email}</strong>, a password reset link has been sent.
            </p>
            <Link to="/login" className="inline-block text-xs font-semibold underline">
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-[#141311]/65">
              Enter your registered email address to receive a password recovery link.
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-semibold hover:bg-[#C85A32] transition cursor-pointer"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/reset-password/', {
        uid: searchParams.get('uid'),
        token: searchParams.get('token'),
        new_password: newPassword,
      });
      toast.success('Password updated! Please sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.errors?.error || 'Invalid or expired reset token');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="p-8 rounded-3xl bg-white border border-[#E2DBD0] space-y-5">
        <h1 className="font-editorial text-3xl font-semibold">Choose New Password</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-semibold hover:bg-[#C85A32] transition cursor-pointer"
          >
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('Verifying your email...');

  useEffect(() => {
    const uid = searchParams.get('uid');
    const token = searchParams.get('token');
    if (uid && token) {
      api
        .get(`/auth/verify-email/?uid=${uid}&token=${token}`)
        .then(() => setStatus('Your email has been verified!'))
        .catch(() => setStatus('Verification link is invalid or has expired.'));
    } else {
      setStatus('Missing verification parameters.');
    }
  }, [searchParams]);

  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
      <h1 className="font-editorial text-4xl font-semibold">{status}</h1>
      <Link
        to="/profile"
        className="inline-block px-6 py-3 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-semibold"
      >
        Go to Profile
      </Link>
    </div>
  );
}