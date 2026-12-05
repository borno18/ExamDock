import React from 'react';
import {
  Cpu,
  Terminal,
  Binary,
  ShieldCheck,
  Database,
  GitBranch,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
  HelpCircle
} from 'lucide-react';

interface IconProps {
  name: string;
  className?: string;
  size?: number;
}

export const ExamIcon: React.FC<IconProps> = ({ name, className = 'w-4 h-4', size }) => {
  switch (name) {
    case 'Cpu':
      return <Cpu className={className} size={size} />;
    case 'Terminal':
      return <Terminal className={className} size={size} />;
    case 'Binary':
      return <Binary className={className} size={size} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} size={size} />;
    case 'Database':
      return <Database className={className} size={size} />;
    case 'GitBranch':
      return <GitBranch className={className} size={size} />;
    case 'Calendar':
      return <Calendar className={className} size={size} />;
    case 'Clock':
      return <Clock className={className} size={size} />;
    case 'CheckCircle2':
      return <CheckCircle2 className={className} size={size} />;
    case 'AlertCircle':
      return <AlertCircle className={className} size={size} />;
    case 'PlayCircle':
      return <PlayCircle className={className} size={size} />;
    default:
      return <HelpCircle className={className} size={size} />;
  }
};
