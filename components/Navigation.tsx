'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  BarChart3, 
  Table, 
  AlertTriangle, 
  TrendingUp, 
  Settings, 
  FileText,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface NavigationProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const navigationItems = [
  {
    id: 'overview',
    label: 'Vue d\'ensemble',
    icon: BarChart3,
    description: 'Scores globaux et métriques clés'
  },
  {
    id: 'columns',
    label: 'Détails des colonnes',
    icon: Table,
    description: 'Analyse détaillée par colonne'
  },
  {
    id: 'issues',
    label: 'Problèmes détectés',
    icon: AlertTriangle,
    description: 'Règles métier et alertes'
  },
  {
    id: 'trends',
    label: 'Tendances',
    icon: TrendingUp,
    description: 'Évolution de la qualité'
  },
  {
    id: 'reports',
    label: 'Rapports',
    icon: FileText,
    description: 'Exports et documentation'
  },
  {
    id: 'settings',
    label: 'Configuration',
    icon: Settings,
    description: 'Règles métier et paramètres'
  }
];

export default function Navigation({ activeSection, onSectionChange }: NavigationProps) {
  return (
    <div className="bg-white border-r border-gray-200 w-20 flex flex-col items-center">
      <nav className="flex-1 w-full flex flex-col items-center justify-center gap-4 py-6">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors border ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-600 shadow'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
              title={`${item.label} — ${item.description}`}
            >
              <Icon className="h-5 w-5" />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
