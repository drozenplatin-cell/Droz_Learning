import React, { useState } from 'react';
import { X, Lock, Mail, User, ArrowRight } from 'lucide-react';
import { DrozBear } from '../common/DrozBear.tsx';
import { DrozLogo } from '../common/DrozLogo.tsx';
import { UserProfile, UserRole } from '../../types/index.ts';

interface AuthModalProps {
  onClose: () => void;
  onLogin: (user: UserProfile) => void;
  currentUser: UserProfile;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLogin, currentUser }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [password, setPassword] = useState('********');
  const [role, setRole] = useState<UserRole>(currentUser.role);
  const [level, setLevel] = useState(currentUser.educationLevel);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser: UserProfile = {
      ...currentUser,
      name: name.trim() || 'Juma Ally',
      email: email.trim() || 'juma.ally@example.com',
      role,
      educationLevel: level
    };
    onLogin(updatedUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded-full bg-slate-100 dark:bg-slate-800"
          aria-label="Close auth modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Side: Royal Navy Welcome */}
        <div className="md:col-span-5 p-8 bg-gradient-to-br from-[#071430] via-[#0F275C] to-[#1D63ED] text-white flex flex-col justify-between items-center text-center">
          <div className="space-y-3 pt-2 flex flex-col items-center">
            <DrozLogo size="sm" theme="dark" />
            <h3 className="text-xl font-black text-white pt-2">Welcome to Droz Learning</h3>
            <p className="text-xs text-sky-100/85">Let&apos;s build your future together!</p>
          </div>

          <div className="my-5">
            <DrozBear size={120} withShirt={true} />
          </div>

          <div className="text-[11px] text-sky-200/80">
            Chekechea · Primary · Secondary · University · Computer Academy
          </div>
        </div>

        {/* Right Side: Account Form */}
        <div className="md:col-span-7 p-6 sm:p-8 space-y-5 text-slate-900 dark:text-slate-100">
          <div>
            <h2 className="text-2xl font-black text-[#0B1E47] dark:text-white">
              {isSignUp ? 'Create Your Account' : 'Sign In / Profile Settings'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isSignUp
                ? 'Join learners achieving excellence across Tanzania.'
                : 'Update your study profile, role, or education level.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {isSignUp && (
              <div>
                <label className="font-semibold block mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Juma Ally"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#1D63ED]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="font-semibold block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#1D63ED]"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold block mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#1D63ED]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold block mb-1">Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="learner">Learner</option>
                  <option value="admin">Administrator</option>
                  <option value="instructor">Instructor</option>
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">Education Level</label>
                <select
                  value={level}
                  onChange={e => setLevel(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="Form 1 (O-Level)">Form 1 (O-Level)</option>
                  <option value="Form 3 (O-Level)">Form 3 (O-Level)</option>
                  <option value="Form 5 (A-Level)">Form 5 (A-Level)</option>
                  <option value="Standard 7">Standard 7 (Primary)</option>
                  <option value="Diploma / Degree">Diploma / Degree</option>
                  <option value="Computer Academy">Computer Academy</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 mt-2 rounded-xl bg-[#1D63ED] hover:bg-[#1650C5] text-white font-bold text-xs shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>{isSignUp ? 'Create Account' : 'Save & Continue Studying'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-1 text-xs text-slate-500">
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="font-bold text-[#1D63ED] dark:text-sky-400 hover:underline"
            >
              {isSignUp ? 'Sign In' : 'Sign Up Free'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
