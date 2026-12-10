import { useState } from 'react';
import { KeyRound, Mail, User, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { supabase } from '../lib/supabase.js';
import { BrandLogo } from './BrandLogo.tsx';

type AuthMode = 'login' | 'register' | 'otp' | 'reset';

interface AuthGateProps {
  onClose?: () => void;
  onContinueAsGuest?: () => void;
  promptHint?: string | null;
}

export function AuthGate({ onClose, onContinueAsGuest, promptHint }: AuthGateProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'info' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setBusy(true);

    try {
      if (mode === 'login') {
        const cleanId = identifier.trim();
        if (!cleanId) throw new Error('请输入用户名或邮箱地址');
        const { session } = await api.loginWithIdentifier(cleanId, password);
        const { error } = await supabase.auth.setSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        });
        if (error) throw error;
      } else if (mode === 'register') {
        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();
        if (
          cleanUsername.length < 2 ||
          cleanUsername.length > 32 ||
          cleanUsername.includes('@') ||
          /\s/.test(cleanUsername)
        ) {
          throw new Error('用户名需为 2–32 位字符，且不能包含空格或 @ 符号');
        }
        if (!cleanEmail) throw new Error('请输入有效的邮箱地址');

        const availability = await api.checkUsername(cleanUsername);
        if (!availability.available) {
          throw new Error(availability.error ?? '该用户名已被使用，请更换其他用户名');
        }

        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { username: cleanUsername },
          },
        });
        if (error) throw error;

        if (!data.session) {
          setMessage({
            type: 'info',
            text: `验证邮件已发送至 ${cleanEmail}，请点击邮件链接完成验证后登录。`,
          });
        }
      } else if (mode === 'reset') {
        const cleanId = identifier.trim();
        if (!cleanId) throw new Error('请输入要重置密码的用户名或邮箱');
        const res = await api.requestPasswordReset(cleanId, window.location.origin);
        setMessage({
          type: 'info',
          text: res.usedEmailInput
            ? `重置密码邮件已发送至 ${cleanId}，请查收邮件。`
            : '重置密码邮件已发送至该账号绑定的邮箱，请查收。',
        });
      } else {
        const cleanId = identifier.trim();
        if (!cleanId) throw new Error('请输入用户名或邮箱地址');
        if (!otpSent) {
          const res = await api.sendAuthOtp(cleanId, window.location.origin);
          setOtpSent(true);
          setMessage({
            type: 'info',
            text: res.usedEmailInput
              ? `验证码已发送至 ${cleanId}，请输入邮件中的验证码或直接点击邮件链接登录。`
              : '验证码已发送至该账号绑定邮箱，请查收。',
          });
        } else {
          const { session } = await api.verifyAuthOtp(cleanId, otpToken.trim());
          const { error } = await supabase.auth.setSession({
            access_token: session.access_token,
            refresh_token: session.refresh_token,
          });
          if (error) throw error;
        }
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : '操作失败，请检查输入后重试',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-slate-950/55 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white shadow-2xl pb-safe sm:max-w-md sm:rounded-3xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭登录窗口"
            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white/90 transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 px-6 py-6 text-center text-white">
          <BrandLogo className="mx-auto h-14 w-14 drop-shadow-md" />
          <h2 className="mt-3 text-xl font-bold tracking-tight">L-Scale 阅读能力测评</h2>
          <p className="mt-1 text-xs text-indigo-200">
            登录以云端保存测评报告，跨手机 / iPad / 电脑同步成长轨迹
          </p>
        </div>

        {promptHint && (
          <div className="border-b border-indigo-100 bg-indigo-50 px-5 py-2.5 text-center text-xs font-medium text-indigo-900">
            {promptHint}
          </div>
        )}

        <div className="grid grid-cols-3 border-b border-slate-100 bg-slate-50/70 text-xs font-semibold">
          {[
            { id: 'login' as const, label: '账号登录' },
            { id: 'register' as const, label: '注册账号' },
            { id: 'otp' as const, label: '邮箱验证码' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMode(item.id);
                setMessage(null);
                setOtpSent(false);
              }}
              className={`min-h-[44px] border-b-2 transition ${
                mode === item.id
                  ? 'border-indigo-600 bg-white text-indigo-700'
                  : 'border-transparent text-slate-500 hover:text-indigo-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
          {mode === 'register' ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700">用户名</label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={32}
                    placeholder="2–32 位，不含空格与 @"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">邮箱地址</label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700">用户名或邮箱</label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="输入用户名或 name@example.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {(mode === 'login' || mode === 'register') && (
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">
                  {mode === 'register' ? '设置密码（至少 6 位）' : '登录密码'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setMessage(null);
                    }}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    忘记密码？
                  </button>
                )}
              </div>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="至少 6 位字符"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>将向注册邮箱发送重置链接</span>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setMessage(null);
                }}
                className="font-medium text-indigo-600 hover:underline"
              >
                返回登录
              </button>
            </div>
          )}

          {mode === 'otp' && otpSent && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">邮件验证码</label>
              <input
                type="text"
                required
                placeholder="输入 6 位验证码"
                value={otpToken}
                onChange={(e) => setOtpToken(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 text-center font-mono text-base tracking-widest focus:border-indigo-600 focus:outline-none"
              />
            </div>
          )}

          {message && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                message.type === 'error'
                  ? 'border border-rose-200 bg-rose-50 text-rose-700'
                  : 'border border-indigo-200 bg-indigo-50 text-indigo-800'
              }`}
            >
              {message.text}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="min-h-[48px] w-full rounded-2xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy
              ? '处理中...'
              : mode === 'login'
                ? '登录'
                : mode === 'register'
                  ? '创建账号'
                  : mode === 'reset'
                    ? '发送重置邮件'
                    : otpSent
                      ? '验证并登录'
                      : '发送邮箱验证码'}
          </button>

          {onContinueAsGuest && (
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="w-full py-2 text-center text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              暂不登录，仅本地体验测评 →
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
