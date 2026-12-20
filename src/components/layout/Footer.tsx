import React from 'react';
import { Mail, ExternalLink } from 'lucide-react';
import { DrozLogo } from '../common/DrozLogo.tsx';
import type { AppPage } from './Navbar.tsx';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
  language: 'EN' | 'SW';
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, language }) => {
  return (
    <footer className="bg-[#081A45] droz-hero-mesh text-white border-t border-blue-800/50 relative overflow-hidden">
      <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-amber-400/70 to-transparent relative z-10" />
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <DrozLogo
              size="md"
              theme="dark"
              showTagline={true}
              onClick={() => onNavigate('home')}
            />
            <p className="text-sm text-sky-100/80 leading-relaxed max-w-md">
              {language === 'SW'
                ? 'Jukwaa la kidijitali la Tanzania na kimataifa kuanzia chekechea hadi chuo kikuu na mafunzo ya vitendo ya kompyuta.'
                : 'Tanzania-first and internationally expandable digital campus connecting early childhood, primary, secondary, diploma colleges, university, and computer training in one clean platform.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
              <a
                href="mailto:drozenplatin@gmail.com"
                className="inline-flex items-center gap-1.5 text-sky-200 hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>drozenplatin@gmail.com</span>
              </a>
              <a
                href="https://droz-developer-web.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sky-300 hover:text-white font-semibold transition-colors"
              >
                <span>Developed by Droz_Developer</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-white">Academic Levels</h4>
            <ul className="space-y-2 text-xs text-sky-100/80">
              <li>
                <button type="button" onClick={() => onNavigate('early_learning')} className="hover:text-white">
                  Early Childhood Studio
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('catalogue')} className="hover:text-white">
                  Primary & Secondary
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('catalogue')} className="hover:text-white">
                  Diploma Programmes
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('catalogue')} className="hover:text-white">
                  University & Postgrad
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-white">Study Platform</h4>
            <ul className="space-y-2 text-xs text-sky-100/80">
              <li>
                <button type="button" onClick={() => onNavigate('notes')} className="hover:text-white">
                  Notes Library
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('computer_training')} className="hover:text-white">
                  Computer Training
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('ai_assistant')} className="hover:text-white">
                  AI Study Assistant
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('wellness')} className="hover:text-white">
                  Student Wellness & Focus
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-white">Governance & Legal</h4>
            <ul className="space-y-2 text-xs text-sky-100/80">
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white">
                  About Droz Learning
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white">
                  Contact & Support
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-white">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('terms')} className="hover:text-white">
                  Terms & Guarantee Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sky-200/75">
          <p>© 2026 Droz Learning — Study Without Limits. Built by Droz_Developer.</p>
          <p>Tanzania & International Digital Campus · Kindergarten to Postgraduate</p>
        </div>
      </div>
    </footer>
  );
};
