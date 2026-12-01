import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  color?: 'indigo' | 'emerald' | 'rose' | 'amber' | 'violet' | 'cyan' | 'teal';
}

export function Badge({ children, color = 'indigo' }: BadgeProps) {
  const colors = {
    indigo: 'bg-orange-100 text-orange-700 border-orange-200',
    emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    rose: 'bg-rose-100 text-rose-700 border-rose-200',
    amber: 'bg-amber-100 text-amber-800 border-amber-200',
    violet: 'bg-orange-50 text-orange-700 border-orange-200',
    cyan: 'bg-sky-100 text-sky-700 border-sky-200',
    teal: 'bg-teal-100 text-teal-700 border-teal-200',
  };

  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border ${colors[color]} font-medium`}>
      {children}
    </span>
  );
}

interface StarRatingProps {
  rating: number;
}

export function StarRating({ rating }: StarRatingProps) {
  return (
    <span className="text-orange-500 text-xs">
      {'★'.repeat(Math.floor(rating))}
      {'☆'.repeat(5 - Math.floor(rating))}
      <span className="text-gray-600 ml-1">{rating}</span>
    </span>
  );
}

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function GlassCard({ children, className = '', hover = true, onClick }: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-white/90 backdrop-blur-md border border-orange-200/80 shadow-sm rounded-2xl ${
        hover
          ? 'hover:bg-white hover:border-orange-400 hover:shadow-md hover:shadow-orange-500/10 hover:scale-[1.02] transition-all duration-300 cursor-pointer'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  accent?: string;
}

export function SectionHeader({ title, subtitle, accent = 'from-orange-600 to-amber-500' }: SectionHeaderProps) {
  return (
    <div className="mb-8">
      <h2 className={`text-3xl font-bold bg-gradient-to-r ${accent} bg-clip-text text-transparent`}>
        {title}
      </h2>
      {subtitle && <p className="text-gray-600 mt-1 text-sm">{subtitle}</p>}
    </div>
  );
}

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
}

export function LoadingSpinner({ size = 'md' }: LoadingSpinnerProps) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`${sizes[size]} animate-spin rounded-full border-2 border-orange-200 border-t-orange-600`} />
  );
}

interface EmptyStateProps {
  message: string;
  icon?: string;
}

export function EmptyState({ message, icon = '📭' }: EmptyStateProps) {
  return (
    <div className="text-center py-12 text-gray-500">
      <div className="text-4xl mb-3">{icon}</div>
      <p>{message}</p>
    </div>
  );
}

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: string;
}

export function SearchInput({ value, onChange, placeholder, icon = '🔍' }: SearchInputProps) {
  return (
    <div className="flex items-center gap-3 bg-white border border-orange-200 rounded-xl px-4 py-3">
      <span>{icon}</span>
      <input
        className="bg-transparent text-gray-900 placeholder-gray-400 outline-none w-full text-sm"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
