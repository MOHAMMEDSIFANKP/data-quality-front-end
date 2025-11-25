'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  RefreshCw, 
  Download, 
  Upload,
  ChevronRight,
  Database,
  Calendar,
  Clock,
  TrendingUp
} from 'lucide-react';

interface HeaderProps {
  tableName: string;
  totalRecords: number;
  profileDate: string;
  overallScore: number;
  onRefresh: () => void;
  onExport: () => void;
  onPublish: () => void;
  refreshing: boolean;
  currentSection: string;
  mostRecentDate?: string;
  mostRecentSource?: string;
}

const sectionLabels = {
  overview: 'Vue d\'ensemble',
  columns: 'Détails des colonnes',
  issues: 'Problèmes détectés',
  trends: 'Tendances',
  reports: 'Rapports',
  settings: 'Configuration'
};

export default function Header({ 
  tableName, 
  totalRecords, 
  profileDate, 
  overallScore, 
  onRefresh, 
  onExport, 
  onPublish,
  refreshing,
  currentSection,
  mostRecentDate,
  mostRecentSource
}: HeaderProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'from-emerald-500 to-green-600';
    if (score >= 60) return 'from-amber-500 to-yellow-600';
    return 'from-red-500 to-rose-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Bon';
    return 'À améliorer';
  };

  const getScoreBgGlow = (score: number) => {
    if (score >= 80) return 'shadow-emerald-500/50';
    if (score >= 60) return 'shadow-amber-500/50';
    return 'shadow-red-500/50';
  };

  return (
    <header className="relative bg-gradient-to-br from-white via-gray-50 to-white border-b border-gray-200 backdrop-blur-xl">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-gray-100/50 via-gray-50/50 to-gray-100/50"></div>
      
      {/* Subtle overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-white/40 to-transparent"></div>
      
      <div className="relative z-10 px-6 py-6">
        {/* Breadcrumbs with glass effect */}
        <div className="flex items-center text-sm text-gray-700 mb-4 font-medium">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 backdrop-blur-md border border-gray-200">
            <Database className="h-4 w-4 text-gray-600" />
            <span className="text-gray-700">Data Quality Platform</span>
          </div>
          <ChevronRight className="h-4 w-4 mx-2 text-gray-400" />
          <div className="px-3 py-1.5 rounded-lg bg-gray-50 backdrop-blur-sm border border-gray-200">
            <span className="text-gray-600">{sectionLabels[currentSection as keyof typeof sectionLabels]}</span>
          </div>
        </div>

        {/* Main Header */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-3">
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                Suivi de la qualité des opportunités
              </h1>
              <Badge className={`px-4 py-1.5 text-sm font-semibold bg-gradient-to-r ${getScoreColor(overallScore)} text-white shadow-lg ${getScoreBgGlow(overallScore)} border-0`}>
                {overallScore.toFixed(1)}% - {getScoreLabel(overallScore)}
              </Badge>
            </div>
            
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 backdrop-blur-md border border-gray-200">
                <Database className="h-4 w-4 text-gray-600" />
                <span className="text-gray-700 font-medium">{tableName.split('.').pop()}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 backdrop-blur-md border border-gray-200">
                <TrendingUp className="h-4 w-4 text-gray-600" />
                <span className="text-gray-700">{totalRecords.toLocaleString()} enregistrements</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 backdrop-blur-md border border-gray-200">
                <Clock className="h-4 w-4 text-gray-600" />
                <span className="text-gray-700">Analyse: {new Date(profileDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          {/* Right section: Freshness + Actions */}
          <div className="flex items-center gap-4 ml-6">
            {/* Fraîcheur - Design élégant */}
            {mostRecentDate && (
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-gray-200/50 to-gray-100/50 rounded-xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
                <div className="relative flex items-center gap-3 px-4 py-3 bg-white backdrop-blur-xl border border-gray-200 rounded-xl shadow-lg hover:border-gray-300 hover:shadow-xl transition-all duration-300 cursor-help group/info">
                  <div className="p-2 bg-gray-100 rounded-lg shadow-sm border border-gray-200">
                    <Calendar className="h-5 w-5 text-gray-700" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 font-medium mb-0.5">Fraîcheur des données</div>
                    <div className="text-base font-bold text-gray-900">{mostRecentDate}</div>
                  </div>
                  {/* Tooltip avec info sur la source - apparaît au survol de toute la carte */}
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 w-80 p-4 bg-gray-900 text-white text-xs rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 pointer-events-none z-50">
                    <p className="font-bold mb-2 text-sm">📍 Source de la date:</p>
                    <p className="text-white/90 leading-relaxed">
                      {mostRecentSource 
                        ? `Trouvée dans la colonne: "${mostRecentSource}"`
                        : 'Analysée depuis les colonnes de date détectées dans les données'}
                    </p>
                    <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Actions avec glassmorphism */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 bg-white backdrop-blur-md border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-300 shadow-sm hover:shadow-md"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''} text-gray-600`} />
                Actualiser
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={onExport}
                className="flex items-center gap-2 bg-white backdrop-blur-md border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-300 shadow-sm hover:shadow-md"
              >
                <Download className="h-4 w-4 text-gray-600" />
                Exporter
              </Button>
              
              <Button
                size="sm"
                onClick={onPublish}
                className="flex items-center gap-2 bg-gradient-to-r from-gray-700 to-gray-900 hover:from-gray-800 hover:to-gray-950 text-white shadow-md hover:shadow-lg transition-all duration-300 border-0"
              >
                <Upload className="h-4 w-4" />
                Publier
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
