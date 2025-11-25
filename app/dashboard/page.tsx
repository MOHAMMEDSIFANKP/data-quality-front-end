'use client';
import React from 'react'
// Lightweight DG Explorer section (inside modal)
function DGExplorerSection({ token, onPickStructure }: { token: string; onPickStructure: (item: {id: string; name: string}) => void }) {
  const [workspaces, setWorkspaces] = React.useState<any[]>([]);
  const [selectedVersionId, setSelectedVersionId] = React.useState<string>("");
  const [sources, setSources] = React.useState<any[]>([]);
  const [selectedParentId, setSelectedParentId] = React.useState<string>("");
  const [containers, setContainers] = React.useState<any[]>([]);
  const [structures, setStructures] = React.useState<any[]>([]);
  const [fields, setFields] = React.useState<any[]>([]);

  const callBrowse = async (body: any) => {
    const res = await fetch('/api/dg-browse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) return { success: false, results: [] };
    return res.json();
  };

  React.useEffect(() => {
    if (!token) return;
    callBrowse({ action: 'workspaces', token }).then((d) => {
      if (d?.success) {
        const items = (d.results || []).filter((w: any) => String(w?.name || '').toLowerCase() !== 'test_workspace');
        setWorkspaces(items);
      }
    });
  }, [token]);

  React.useEffect(() => {
    if (!selectedVersionId || !token) return;
    callBrowse({ action: 'sources', token, versionId: selectedVersionId }).then((d) => {
      if (d?.success) setSources(d.results || []);
    });
    setContainers([]);
    setStructures([]);
    setFields([]);
    setSelectedParentId("");
  }, [selectedVersionId, token]);

  const loadContainers = async (parentId: string) => {
    const d = await callBrowse({ action: 'containers', token, versionId: selectedVersionId, parentId });
    if (d?.success) setContainers(d.results || []);
  };
  const loadStructures = async (parentId?: string) => {
    const d = await callBrowse({ action: 'structures', token, versionId: selectedVersionId, parentId, type: 'Table' });
    const v = await callBrowse({ action: 'structures', token, versionId: selectedVersionId, parentId, type: 'View' });
    const a = [ ...(d?.results || []), ...(v?.results || []) ];
    setStructures(a);
  };
  const loadFields = async (structureId: string) => {
    const d = await callBrowse({ action: 'fields', token, versionId: selectedVersionId, parentId: structureId, type: 'Column' });
    if (d?.success) setFields(d.results || []);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
      <div className="border rounded-lg p-2 max-h-64 overflow-y-auto">
        <div className="text-xs font-semibold mb-2">Workspaces</div>
        {workspaces.map((w) => (
          <button key={w.defaultVersionId} onClick={() => setSelectedVersionId(w.defaultVersionId)} className={`block w-full text-left px-2 py-1 rounded ${selectedVersionId===w.defaultVersionId?'bg-blue-50':''}`}>
            {w.name}
          </button>
        ))}
      </div>
      <div className="border rounded-lg p-2 max-h-64 overflow-y-auto">
        <div className="text-xs font-semibold mb-2">Sources / Containers</div>
        {sources.map((s) => (
          <button key={s.id} onClick={() => { setSelectedParentId(s.id); loadContainers(s.id); loadStructures(s.id); }} className={`block w-full text-left px-2 py-1 rounded ${selectedParentId===s.id?'bg-blue-50':''}`}>
            {s.name}
          </button>
        ))}
        {containers.length > 0 && (
          <div className="mt-2 border-t pt-2">
            {containers.map((c) => (
              <button key={c.id} onClick={() => { setSelectedParentId(c.id); loadContainers(c.id); loadStructures(c.id); }} className={`block w-full text-left px-2 py-1 rounded ${selectedParentId===c.id?'bg-blue-50':''}`}>
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="border rounded-lg p-2 max-h-64 overflow-y-auto">
        <div className="text-xs font-semibold mb-2">Tables / Views</div>
        {structures.map((st) => (
          <button key={st.id} onClick={() => { loadFields(st.id); onPickStructure({ id: st.id, name: st.name }); }} className="block w-full text-left px-2 py-1 rounded hover:bg-gray-50">
            {st.name}
          </button>
        ))}
      </div>
      <div className="border rounded-lg p-2 max-h-64 overflow-y-auto">
        <div className="text-xs font-semibold mb-2">Fields</div>
        {fields.map((f) => (
          <div key={f.id} className="text-xs px-2 py-1">{f.name}</div>
        ))}
      </div>
    </div>
  );
}


import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Database, 
  AlertCircle, 
  CheckCircle, 
  RefreshCw, 
  TrendingUp,
  Download,
  Search,
  Info,
  HelpCircle,
  Upload,
  FileText,
  FileJson,
  FileCode,
  X
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import Header from '@/components/Header';

interface ColumnProfile {
  column_name: string;
  data_type: string;
  null_count: number;
  null_percentage: number;
  unique_count: number;
  unique_percentage: number;
  completeness_score: number;
  sample_values: any[];
  issues?: string[];
  min?: number | string;
  max?: number | string;
  mean?: number;
  median?: number;
  std?: number;
  date_validity_pct?: number;
  validity_score?: number;
  uniqueness_score?: number;
}

interface OpportunityScore {
  opportunity_score: number;
  breakdown: {
    completeness: { score: number; weight: number; contribution: number; description: string };
    validity: { score: number; weight: number; contribution: number; description: string };
    uniqueness: { score: number; weight: number; contribution: number; description: string };
    consistency: { score: number; weight: number; contribution: number; description: string };
  };
  confidence_level: string;
  total_records: number;
  interpretation: string;
  freshness_info?: {
    most_recent_date?: string;
    oldest_date?: string;
    source_column?: string;
  };
}

interface ProfilingData {
  table_name: string;
  total_records: number;
  profile_date: string;
  columns: ColumnProfile[];
  overall_quality_score: number;
  quality_dimensions?: {
    completeness?: number;
    validity?: number;
    uniqueness?: number;
    freshness?: number;
  };
  opportunity_score?: OpportunityScore;
}

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b'];

export default function DashboardPage() {
  const [profilingData, setProfilingData] = useState<ProfilingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTable, setSelectedTable] = useState('szdp-cons-bioforce-prd.water_crm_bioforce2.v_fct_opportunity');
  const [sortConfig, setSortConfig] = useState<{ key: keyof ColumnProfile; direction: 'asc' | 'desc' } | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [downloading, setDownloading] = useState<'none' | 'nulls' | 'duplicates' | 'issues' | 'excel' | 'json'>('none');
  const [showHelp, setShowHelp] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishTarget, setPublishTarget] = useState<'data-galaxy' | 'coalesce-catalog'>('data-galaxy');
  const [dataGalaxyToken, setDataGalaxyToken] = useState('');
  const [dataGalaxyResourceId, setDataGalaxyResourceId] = useState('');
  const [coalesceToken, setCoalesceToken] = useState('');
  const [coalesceResourceId, setCoalesceResourceId] = useState('');
  const [coalesceTableId, setCoalesceTableId] = useState('');
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [connectionMessage, setConnectionMessage] = useState('');
  const [availableTables, setAvailableTables] = useState<Array<{id: string; name: string; url?: string}>>([]);
  const [selectedPublishTable, setSelectedPublishTable] = useState<{id: string; name: string} | null>(null);
  const [tableCurrentDescription, setTableCurrentDescription] = useState<string | null>(null);
  const [tableColumns, setTableColumns] = useState<Array<{name: string; type?: string; description?: string}>>([]);
  const [loadingTableInfo, setLoadingTableInfo] = useState(false);
  const [schemaInfo, setSchemaInfo] = useState<any>(null);
  const [loadingSchema, setLoadingSchema] = useState(false);
  const [showSchemaExplorer, setShowSchemaExplorer] = useState(false);
  const [statusColumn, setStatusColumn] = useState('stage_name');
  const [statusCounts, setStatusCounts] = useState<{ name: string; value: number }[]>([]);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [activeSection, setActiveSection] = useState<'overview' | 'columns' | 'issues' | 'trends' | 'reports' | 'settings'>('overview');
  // Navbar hover state
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);

  const navItems = [
    { id: 'overview', label: "Vue d'ensemble", description: 'Scores globaux et métriques clés', icon: TrendingUp },
    { id: 'columns', label: 'Détails des colonnes', description: 'Analyse détaillée par colonne', icon: Database },
    { id: 'issues', label: 'Problèmes détectés', description: 'Règles métier et alertes', icon: AlertCircle },
    { id: 'trends', label: 'Tendances', description: 'Évolution de la qualité', icon: TrendingUp },
    { id: 'reports', label: 'Rapports', description: 'Exports et documentation', icon: Download },
    { id: 'settings', label: 'Configuration', description: 'Règles métier et paramètres', icon: Info },
  ];
  
  // État pour les règles métier personnalisées
  const [customRules, setCustomRules] = useState([
    { type: 'null_threshold', enabled: true, value: 10, label: 'Taux de null élevé (%)' },
    { type: 'uniqueness_threshold', enabled: true, value: 95, label: 'Unicité minimale pour identifiants (%)' },
    { type: 'validity_threshold', enabled: true, value: 90, label: 'Validité minimale (%)' },
    { type: 'detect_negative_amounts', enabled: true, value: true, label: 'Détecter montants négatifs' },
    { type: 'detect_out_of_range', enabled: true, value: true, label: 'Détecter valeurs hors plage' },
    { type: 'date_validity_scope', enabled: true, value: 3, label: 'Scope dates (années)' },
  ]);

  useEffect(() => {
    fetchProfilingData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Charger les value-counts pour le donut des statuts (doit être avant tout return conditionnel)
  useEffect(() => {
    const fetchCounts = async () => {
      if (!profilingData) return;
      try {
        const res = await fetch(`/api/value-counts?table=${encodeURIComponent(profilingData.table_name)}&column=${encodeURIComponent(statusColumn)}&top=50`);
        if (!res.ok) return;
        const json = await res.json();
        const items = (json.data?.items || []).map((it: any) => ({ name: String(it.name).substring(0, 20), value: Number(it.value) }));
        setStatusCounts(items);
      } catch (e) {
        console.error('value-counts error', e);
      }
    };
    if (profilingData?.table_name && statusColumn) fetchCounts();
  }, [profilingData?.table_name, statusColumn, profilingData]);

  const fetchProfilingData = async () => {
    if (!selectedTable) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/profiling/${selectedTable}?limit=10000`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Échec de la récupération des données');
      }
      const data = await response.json();
      setProfilingData(data);
    } catch (err: any) {
      console.error('Erreur lors de la récupération des données:', err);
      setError(err.message || 'Erreur de connexion au backend');
    } finally {
      setLoading(false);
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-xl opacity-50 animate-pulse"></div>
            <div className="relative animate-spin rounded-full h-20 w-20 border-4 border-white/20 border-t-purple-400 mx-auto"></div>
          </div>
          <p className="text-white/90 text-lg font-medium">Chargement des données...</p>
          <div className="flex items-center justify-center gap-2 text-white/60 text-sm">
            <Database className="h-4 w-4 animate-pulse" />
            <span>Analyse en cours...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!profilingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <Card className="max-w-md bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
          <CardHeader>
            <div className="relative mx-auto mb-4 w-16 h-16">
              <div className="absolute inset-0 bg-red-500/30 rounded-full blur-xl"></div>
              <AlertCircle className="relative h-16 w-16 text-red-400 mx-auto" />
            </div>
            <CardTitle className="text-center text-white text-xl">Erreur de Chargement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <p className="text-white/80">{error || 'Impossible de charger les données'}</p>
            <Button 
              onClick={fetchProfilingData} 
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-xl"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Réessayer
            </Button>
            <p className="text-sm text-white/60">
              Assurez-vous que le backend FastAPI est démarré sur http://localhost:8000
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completenessData = profilingData.columns.map(col => ({
    name: col.column_name.length > 15 ? col.column_name.substring(0, 15) + '...' : col.column_name,
    Complétude: col.completeness_score
  }));

  const issuesByColumn = profilingData.columns
    .filter(col => col.null_count > 0)
    .map(col => ({
      name: col.column_name.length > 15 ? col.column_name.substring(0, 15) + '...' : col.column_name,
      'Valeurs nulles': col.null_count
    }))
    .sort((a, b) => b['Valeurs nulles'] - a['Valeurs nulles'])
    .slice(0, 10);

  // Préparer les données de distribution de statut via l'API value-counts
  const getStatusDistribution = () => {
    return statusCounts;
  };

  

  // Agrégation des problèmes (issues)
  const topProblems = profilingData.columns
    .map(col => ({
      column: col.column_name,
      issues: col.issues || [],
      severity: (col.issues || []).length,
      nullPct: col.null_percentage,
      completeness: col.completeness_score,
    }))
    .filter(x => x.severity > 0)
    .sort((a, b) => b.severity - a.severity || b.nullPct - a.nullPct)
    .slice(0, 10);

  // Distribution de la qualité basée sur le completeness_score de chaque colonne
  // Catégorise les colonnes selon leur pourcentage de complétude
  const qualityDistribution = [
    { 
      name: 'Excellent', 
      value: profilingData.columns.filter(c => c.completeness_score >= 90).length, 
      color: '#10b981', 
      range: '≥90%',
      description: 'Colonnes avec très peu ou aucune valeur manquante'
    },
    { 
      name: 'Bon', 
      value: profilingData.columns.filter(c => c.completeness_score >= 70 && c.completeness_score < 90).length, 
      color: '#f59e0b', 
      range: '70-89%',
      description: 'Colonnes avec quelques valeurs manquantes (<30%)'
    },
    { 
      name: 'À améliorer', 
      value: profilingData.columns.filter(c => c.completeness_score < 70).length, 
      color: '#ef4444', 
      range: '<70%',
      description: 'Colonnes avec plus de 30% de valeurs manquantes'
    },
  ];

  // Tri et filtrage
  const handleSort = (key: keyof ColumnProfile) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortedAndFilteredColumns = () => {
    let filtered = profilingData.columns.filter(col => {
      const matchesSearch = col.column_name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'all' || col.data_type === typeFilter;
      return matchesSearch && matchesType;
    });

    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        
        if (aValue === undefined || bValue === undefined) return 0;
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  };

  // Export CSV
  const exportToCSV = () => {
    if (!profilingData) return;
    
    const columns = getSortedAndFilteredColumns();
    const headers = ['Colonne', 'Type', 'Complétude', '% Null', '% Unique', 'Min', 'Max', 'Moyenne', 'Médiane'];
    const rows = columns.map(col => [
      col.column_name,
      col.data_type,
      col.completeness_score.toFixed(2),
      col.null_percentage.toFixed(2),
      col.unique_percentage.toFixed(2),
      col.min || '',
      col.max || '',
      col.mean?.toFixed(2) || '',
      col.median?.toFixed(2) || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${profilingData.table_name}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Export Excel des colonnes avec problèmes uniquement
  const exportColumnsWithIssues = async () => {
    if (!profilingData) return;
    try {
      setDownloading('issues');
      const columnsWithIssues = profilingData.columns.filter(col => (col.issues?.length || 0) > 0);
      
      // Créer un CSV avec les colonnes problématiques
      const headers = ['Colonne', 'Type', 'Complétude', '% Null', '% Unique', 'Problèmes'];
      const rows = columnsWithIssues.map(col => [
        col.column_name,
        col.data_type,
        col.completeness_score.toFixed(2),
        col.null_percentage.toFixed(2),
        col.unique_percentage.toFixed(2),
        (col.issues || []).join('; ')
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${profilingData.table_name}_colonnes_problematiques_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
    } catch (e) {
      console.error(e);
      alert('Impossible d\'exporter les colonnes problématiques');
    } finally {
      setDownloading('none');
    }
  };

  // Export JSON des métriques complètes
  const exportMetricsJSON = () => {
    if (!profilingData) return;
    try {
      setDownloading('json');
      const metrics = {
        table_name: profilingData.table_name,
        profile_date: profilingData.profile_date,
        total_records: profilingData.total_records,
        overall_quality_score: profilingData.overall_quality_score,
        quality_dimensions: profilingData.quality_dimensions,
        opportunity_score: profilingData.opportunity_score,
        columns_count: profilingData.columns.length,
        total_issues: profilingData.columns.reduce((acc, col) => acc + (col.issues?.length || 0), 0),
        columns_summary: profilingData.columns.map(col => ({
          column_name: col.column_name,
          data_type: col.data_type,
          completeness_score: col.completeness_score,
          null_percentage: col.null_percentage,
          unique_percentage: col.unique_percentage,
          issues: col.issues || []
        }))
      };

      const jsonContent = JSON.stringify(metrics, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${profilingData.table_name}_metriques_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
    } catch (e) {
      console.error(e);
      alert('Impossible d\'exporter les métriques');
    } finally {
      setDownloading('none');
    }
  };

  // Générer rapport HTML
  const generateHTMLReport = async () => {
    if (!profilingData) return;
    try {
      setDownloading('excel'); // réutiliser l'état loading
      const res = await fetch(`/api/profiling/${encodeURIComponent(profilingData.table_name)}?limit=10000&export_html=true`);
      if (!res.ok) throw new Error('Échec génération rapport');
      const data = await res.json();
      
      // Afficher le chemin si fourni par le backend
      const htmlPath = data.html_report_path || 'répertoire d\'export du backend (EXPORT_DIR)';
      alert(`✅ Rapport HTML généré avec succès!\n\n📍 Localisation: ${htmlPath}\n\n💡 Par défaut, le fichier est sauvegardé dans le répertoire où le backend s'exécute (EXPORT_DIR).`);
    } catch (e: any) {
      console.error(e);
      alert(`❌ Impossible de générer le rapport HTML: ${e.message}\n\n💡 Assurez-vous que ydata-profiling est installé: pip install ydata-profiling`);
    } finally {
      setDownloading('none');
    }
  };

  const totalIssues = profilingData.columns.reduce((acc, col) => acc + (col.issues?.length || 0), 0);

  const filteredColumns = getSortedAndFilteredColumns();

  const downloadAnomalies = async (focus: 'nulls' | 'duplicates') => {
    try {
      setDownloading(focus);
      const url = `/api/anomalies/${encodeURIComponent(profilingData.table_name)}?focus=${focus}&limit=500`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Échec export anomalies');
      const data = await res.json();
      const blob = new Blob([data.csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${profilingData.table_name.replace(/\./g, '_')}_anomalies_${focus}.csv`;
      link.click();
    } catch (e) {
      console.error(e);
      alert('Impossible de télécharger les anomalies');
    } finally {
      setDownloading('none');
    }
  };

  // Test de connexion pour Data Galaxy
  const testDataGalaxyConnection = async () => {
    if (!dataGalaxyToken || dataGalaxyToken.length < 10) {
      setConnectionStatus('idle');
      setAvailableTables([]);
      return;
    }

    setTestingConnection(true);
    setConnectionStatus('testing');
    setConnectionMessage('Vérification de la connexion...');

    try {
      const res = await fetch('/api/test-data-galaxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: dataGalaxyToken })
      });
      
      const data = await res.json();
      if (res.ok && data.success) {
        setConnectionStatus('success');
        setConnectionMessage('✅ Connecté');
        setAvailableTables(data.tables || []);
      } else {
        setConnectionStatus('error');
        setConnectionMessage(`❌ ${data.message || 'Erreur de connexion'}`);
        setAvailableTables([]);
      }
    } catch (e: any) {
      setConnectionStatus('error');
      setConnectionMessage(`❌ Erreur: ${e.message}`);
      setAvailableTables([]);
    } finally {
      setTestingConnection(false);
    }
  };

  // Test de connexion pour Coalesce Catalog
  const testCoalesceConnection = async () => {
    if (!coalesceToken || coalesceToken.length < 10) {
      setConnectionStatus('idle');
      setAvailableTables([]);
      return;
    }

    setTestingConnection(true);
    setConnectionStatus('testing');
    setConnectionMessage('Vérification de la connexion...');

    try {
      const res = await fetch('/api/test-coalesce-catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          token: coalesceToken,
          search_term: profilingData?.table_name.split('.').pop() || ''
        })
      });
      
      const data = await res.json();
      if (res.ok && data.success) {
        setConnectionStatus('success');
        setConnectionMessage('✅ Connecté');
        setAvailableTables(data.tables || []);
      } else {
        setConnectionStatus('error');
        setConnectionMessage(`❌ ${data.message || 'Erreur de connexion'}`);
        setAvailableTables([]);
      }
    } catch (e: any) {
      setConnectionStatus('error');
      setConnectionMessage(`❌ Erreur: ${e.message}`);
      setAvailableTables([]);
    } finally {
      setTestingConnection(false);
    }
  };

  // Récupérer les infos de la table sélectionnée (description actuelle)
  const fetchTableInfo = async (tableId: string, tableName: string) => {
    if (!tableId) return;
    
    setLoadingTableInfo(true);
    setTableCurrentDescription(null);
    setTableColumns([]);
    
    try {
      if (publishTarget === 'data-galaxy') {
        // Pour Data Galaxy, on récupère via l'API
        const res = await fetch(`/api/get-table-info-data-galaxy`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            token: dataGalaxyToken,
            table_id: tableId 
          })
        });
        if (res.ok) {
          const data = await res.json();
          setTableCurrentDescription(data.description || null);
          setTableColumns(data.columns || []);
        }
      } else {
        // Pour Coalesce Catalog
        const res = await fetch(`/api/get-table-info-coalesce`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            token: coalesceToken,
            table_id: tableId 
          })
        });
        if (res.ok) {
          const data = await res.json();
          setTableCurrentDescription(data.description || null);
          setTableColumns(data.columns || []);
        }
      }
    } catch (e: any) {
      console.error('Erreur récupération infos table:', e);
      setTableCurrentDescription(null);
      setTableColumns([]);
    } finally {
      setLoadingTableInfo(false);
    }
  };

  const handlePublish = () => {
    if (publishTarget === 'data-galaxy') {
    if (!dataGalaxyToken) {
      alert('Veuillez saisir votre token Data Galaxy');
      return;
    }
      if (selectedPublishTable) {
        setDataGalaxyResourceId(selectedPublishTable.name);
    }
    setShowPublishModal(false);
    publishToDataGalaxy();
    } else {
      if (!coalesceToken) {
        alert('Veuillez saisir votre token Coalesce Catalog');
        return;
      }
      if (selectedPublishTable) {
        setCoalesceTableId(selectedPublishTable.id);
        setCoalesceResourceId(selectedPublishTable.name);
      }
      setShowPublishModal(false);
      publishToCoalesceCatalog();
    }
  };

  const publishToDataGalaxy = async () => {
    try {
      setPublishing(true);
      const res = await fetch('/api/publish-data-galaxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: dataGalaxyToken,
          resource_id: dataGalaxyResourceId || profilingData.table_name,
        })
      });
      if (!res.ok) throw new Error('Échec publication');
      const data = await res.json();
      alert(`✅ ${data.message}\n\nTable: ${data.table_url}`);
      setDataGalaxyToken('');
      setDataGalaxyResourceId('');
    } catch (e: any) {
      console.error(e);
      alert(`❌ Impossible de publier dans Data Galaxy: ${e.message}`);
    } finally {
      setPublishing(false);
    }
  };

  const publishToCoalesceCatalog = async () => {
    try {
      setPublishing(true);
      const res = await fetch('/api/publish-coalesce-catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: coalesceToken,
          resource_id: coalesceResourceId || profilingData.table_name,
          table_id: coalesceTableId || undefined,
        })
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({ message: 'Erreur inconnue' }));
        // Extraire le message d'erreur du détail si présent
        const errorMessage = error.detail || error.message || 'Échec publication';
        throw new Error(errorMessage);
      }
      const data = await res.json();
      alert(`✅ ${data.message}\n\nTable ID: ${data.table_id}`);
      setCoalesceToken('');
      setCoalesceResourceId('');
      setCoalesceTableId('');
    } catch (e: any) {
      console.error(e);
      alert(`❌ Impossible de publier dans Coalesce Catalog: ${e.message}`);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30" style={{ overflowX: 'hidden' }}>
      {/* Fixed left, centered vertical navbar */}
      <div className="fixed left-4 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-3">
        {navItems.map((item) => {
          const Icon = item.icon as any;
          const isActive = activeSection === (item.id as any);
          return (
            <div key={item.id} className="relative group">
              <button
                onClick={() => setActiveSection(item.id as any)}
                onMouseEnter={() => setHoveredNav(item.id)}
                onMouseLeave={() => setHoveredNav(null)}
                title={`${item.label} — ${item.description}`}
                className={`relative h-14 w-14 rounded-xl flex items-center justify-center border-2 transition-all duration-300 ${
                  isActive 
                    ? 'bg-gradient-to-br from-purple-600 to-blue-600 text-white border-purple-400 shadow-2xl shadow-purple-500/50 scale-110' 
                    : 'bg-white/80 backdrop-blur-md text-gray-700 border-white/40 hover:bg-white hover:border-purple-300 hover:scale-105 shadow-lg'
                }`}
              >
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-400/50 to-blue-400/50 rounded-xl blur-md"></div>
                )}
                <Icon className="relative h-6 w-6" />
              </button>
              {/* Hover label */}
              <div
                className={`pointer-events-none absolute left-14 top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-1 rounded-md border text-xs shadow bg-white text-gray-800 border-gray-200 transition-opacity ${
                  hoveredNav === item.id ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <span className="font-semibold">{item.label}</span>
                <span className="text-gray-500 ml-2">{item.description}</span>
          </div>
            </div>
          );
        })}
        </div>

      {/* Main content area with padding for fixed navbar */}
      <div className="flex-1">
        <Header
          tableName={profilingData.table_name}
          totalRecords={profilingData.total_records}
          profileDate={profilingData.profile_date}
          overallScore={profilingData.overall_quality_score}
          onRefresh={fetchProfilingData}
          onExport={exportToCSV}
          onPublish={() => setShowPublishModal(true)}
          refreshing={loading}
          currentSection={activeSection}
          mostRecentDate={profilingData.opportunity_score?.freshness_info?.most_recent_date}
          mostRecentSource={profilingData.opportunity_score?.freshness_info?.source_column}
        />
        <div className="p-4 md:p-8" style={{ overflow: 'visible' }}>
          <div className="max-w-7xl mx-auto space-y-8" style={{ overflow: 'visible' }}>
            {/* Vue conditionnelle selon la section active */}
            {activeSection === 'overview' && (
              <>
        {/* Stats Cards - Design moderne avec glassmorphism */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="relative group overflow-hidden border-0 bg-white shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] border border-blue-100">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-cyan-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="relative p-6 bg-gradient-to-br from-white to-blue-50/30">
              <div className="flex items-center justify-between">
                <div className="z-10">
                  <p className="text-gray-600 text-sm mb-2 font-semibold">Enregistrements</p>
                  <p className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">{profilingData.total_records.toLocaleString()}</p>
                </div>
                <div className="relative z-10 p-4 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Database className="h-10 w-10 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative group overflow-hidden border-0 bg-white shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] border border-purple-100">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-pink-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="relative p-6 bg-gradient-to-br from-white to-purple-50/30">
              <div className="flex items-center justify-between">
                <div className="z-10">
                  <p className="text-gray-600 text-sm mb-2 font-semibold">Colonnes</p>
                  <p className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">{profilingData.columns.length}</p>
                </div>
                <div className="relative z-10 p-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="h-10 w-10 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative group overflow-hidden border-0 bg-white shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] border border-emerald-100">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="relative p-6 bg-gradient-to-br from-white to-emerald-50/30">
              <div className="flex items-center justify-between">
                <div className="z-10">
                  <p className="text-gray-600 text-sm mb-2 font-semibold">Score d'Opportunité</p>
                  <p className="text-5xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">{profilingData.overall_quality_score.toFixed(1)}%</p>
                </div>
                <div className="relative z-10 p-4 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <CheckCircle className="h-10 w-10 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative group overflow-hidden border-0 bg-white shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] border border-red-100">
            <div className="absolute inset-0 bg-gradient-to-br from-red-50 to-rose-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardContent className="relative p-6 bg-gradient-to-br from-white to-red-50/30">
              <div className="flex items-center justify-between">
                <div className="z-10">
                  <p className="text-gray-600 text-sm mb-2 font-semibold">Problèmes</p>
                  <p className="text-5xl font-bold bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent">{totalIssues}</p>
                </div>
                <div className="relative z-10 p-4 bg-gradient-to-br from-red-500 to-rose-500 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <AlertCircle className="h-10 w-10 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quality Dimensions - Design ultra moderne */}
        {profilingData.quality_dimensions && (
          <div className="flex justify-center" style={{ overflow: 'visible' }}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5 max-w-6xl" style={{ overflow: 'visible' }}>
            {[
              { 
                key: 'completeness', 
                label: 'Complétude', 
                color: 'text-blue-600',
                bgGradient: 'from-blue-50 to-blue-100',
                borderHover: 'hover:border-blue-400',
                description: 'Pourcentage de valeurs non nulles. Indique dans quelle mesure les données sont complètes et exploitables.',
                icon: Database
              },
              { 
                key: 'validity', 
                label: 'Validité', 
                color: 'text-emerald-600',
                bgGradient: 'from-emerald-50 to-emerald-100',
                borderHover: 'hover:border-emerald-400',
                description: 'Conformité des données aux formats attendus (regex email, téléphone, IBAN, SIREN, plages numériques).',
                icon: CheckCircle
              },
              { 
                key: 'uniqueness', 
                label: 'Unicité', 
                color: 'text-purple-600',
                bgGradient: 'from-purple-50 to-purple-100',
                borderHover: 'hover:border-purple-400',
                description: 'Diversité des valeurs uniques. Important pour les identifiants et clés primaires.',
                icon: TrendingUp
              },
              { 
                key: 'consistency', 
                label: 'Cohérence', 
                color: 'text-amber-600',
                bgGradient: 'from-amber-50 to-amber-100',
                borderHover: 'hover:border-amber-400',
                description: 'Mesure la stabilité et la dispersion des valeurs numériques. Détecte les valeurs aberrantes et l\'écart-type anormal.',
                icon: Database
              },
            ].map((dim) => {
              const IconComponent = dim.icon;
                const value = ((profilingData.quality_dimensions as any)[dim.key] || 0);
                const colorMap: Record<string, {gradient: string, bg: string, iconBg: string, textGradient: string, icon: string, borderColor: string}> = {
                  completeness: { gradient: 'from-blue-50 to-cyan-50', bg: 'from-blue-500 to-cyan-500', iconBg: 'from-blue-500 to-cyan-500', textGradient: 'from-blue-600 to-cyan-600', icon: 'text-blue-600', borderColor: 'border-blue-200' },
                  validity: { gradient: 'from-emerald-50 to-green-50', bg: 'from-emerald-500 to-green-500', iconBg: 'from-emerald-500 to-green-500', textGradient: 'from-emerald-600 to-green-600', icon: 'text-emerald-600', borderColor: 'border-emerald-200' },
                  uniqueness: { gradient: 'from-purple-50 to-pink-50', bg: 'from-purple-500 to-pink-500', iconBg: 'from-purple-500 to-pink-500', textGradient: 'from-purple-600 to-pink-600', icon: 'text-purple-600', borderColor: 'border-purple-200' },
                  consistency: { gradient: 'from-amber-50 to-orange-50', bg: 'from-amber-500 to-orange-500', iconBg: 'from-amber-500 to-orange-500', textGradient: 'from-amber-600 to-orange-600', icon: 'text-amber-600', borderColor: 'border-amber-200' }
                };
                const colors = colorMap[dim.key] || colorMap.completeness;
                
              return (
                <Card 
                  key={dim.key} 
                    className={`relative group overflow-visible border-2 ${colors.borderColor} bg-white shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02]`}
                >
                    <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                    <CardContent className="relative p-6 bg-white">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3 z-10">
                          <div className={`p-3 bg-gradient-to-br ${colors.iconBg} rounded-xl shadow-lg`}>
                            <IconComponent className={`h-6 w-6 ${colors.icon}`} />
                      </div>
                          <p className="text-gray-800 text-sm font-bold">{dim.label}</p>
                    </div>
                        <div className="relative group/info">
                          <Info className="h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors cursor-help z-10" />
                          {/* Tooltip au survol de l'icône - positionné au-dessus */}
                          <div className="absolute right-0 bottom-full mb-2 w-80 p-4 bg-gray-900 text-white text-xs rounded-xl shadow-2xl border border-gray-700 opacity-0 invisible group-hover/info:opacity-100 group-hover/info:visible transition-all duration-200 pointer-events-none z-[9999]">
                            <p className="leading-relaxed font-medium">{dim.description}</p>
                            {/* Flèche pointant vers l'icône */}
                            <div className="absolute right-6 top-full w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-transparent border-t-gray-900"></div>
                          </div>
                        </div>
                      </div>
                      <div className="relative z-10">
                        <p className={`text-5xl font-bold bg-gradient-to-r ${colors.textGradient} bg-clip-text text-transparent`}>
                        {value.toFixed(1)}%
                      </p>
                        <div className="mt-3 h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                          <div 
                            className={`h-full bg-gradient-to-r ${colors.bg} transition-all duration-1000 shadow-lg`}
                            style={{ width: `${value}%` }}
                          />
                    </div>
                      </div>
                  </CardContent>
                </Card>
              );
            })}
            </div>
          </div>
        )}


        {/* Score d'Opportunité - Design premium */}
        {profilingData.opportunity_score && (
          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-purple-900/40 via-blue-900/30 to-indigo-900/40 backdrop-blur-2xl shadow-2xl">
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 via-blue-600/20 to-indigo-600/20 animate-pulse"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
            
            <CardHeader className="relative z-10 border-b border-white/10 pb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative p-4 bg-gradient-to-br from-purple-500/30 to-blue-500/30 rounded-2xl backdrop-blur-md border border-white/20 shadow-xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-400/50 to-blue-400/50 rounded-2xl blur-lg"></div>
                    <TrendingUp className="relative h-10 w-10 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent mb-2">
                      Score d'Opportunité
                    </CardTitle>
                    <p className="text-sm text-white/70">Évaluation globale de la qualité des données pour l'exploitation commerciale</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600/50 to-blue-600/50 blur-xl"></div>
                    <div className="relative text-6xl font-bold bg-gradient-to-r from-purple-200 via-white to-blue-200 bg-clip-text text-transparent">
                      {profilingData.opportunity_score.opportunity_score.toFixed(1)}%
                    </div>
                  </div>
                  <Badge className="mt-2 bg-white/20 backdrop-blur-md border-white/30 text-white px-3 py-1">
                    Confiance: {profilingData.opportunity_score.confidence_level}
                  </Badge>
                </div>
              </div>
              <div className="mt-6 p-5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 shadow-xl">
                <p className="text-sm font-semibold text-white/90 mb-2 flex items-center gap-2">
                  <span className="text-xl">📝</span> Interprétation:
                </p>
                <p className="text-sm text-white/80 leading-relaxed">{profilingData.opportunity_score.interpretation}</p>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                {[
                  { 
                    key: 'completeness', 
                    label: 'Complétude', 
                    iconColor: 'text-blue-300',
                    gradient: 'from-blue-500/30 to-cyan-500/30',
                    bgGradient: 'from-blue-600/20 to-cyan-600/20',
                    textGradient: 'from-blue-200 to-cyan-200'
                  },
                  { 
                    key: 'validity', 
                    label: 'Validité', 
                    iconColor: 'text-emerald-300',
                    gradient: 'from-emerald-500/30 to-green-500/30',
                    bgGradient: 'from-emerald-600/20 to-green-600/20',
                    textGradient: 'from-emerald-200 to-green-200'
                  },
                  { 
                    key: 'uniqueness', 
                    label: 'Unicité', 
                    iconColor: 'text-amber-300',
                    gradient: 'from-amber-500/30 to-orange-500/30',
                    bgGradient: 'from-amber-600/20 to-orange-600/20',
                    textGradient: 'from-amber-200 to-orange-200'
                  },
                  { 
                    key: 'consistency', 
                    label: 'Cohérence', 
                    iconColor: 'text-purple-300',
                    gradient: 'from-purple-500/30 to-pink-500/30',
                    bgGradient: 'from-purple-600/20 to-pink-600/20',
                    textGradient: 'from-purple-200 to-pink-200'
                  },
                ].map((dim) => {
                  const breakdown = profilingData.opportunity_score?.breakdown[dim.key as keyof typeof profilingData.opportunity_score.breakdown];
                  
                  // SVG icons
                  const getIcon = () => {
                    switch(dim.key) {
                      case 'completeness':
                        return (
                          <svg className={`w-8 h-8 ${dim.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                        );
                      case 'validity':
                        return (
                          <svg className={`w-8 h-8 ${dim.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        );
                      case 'uniqueness':
                        return (
                          <svg className={`w-8 h-8 ${dim.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                          </svg>
                        );
                      case 'consistency':
                        return (
                          <svg className={`w-8 h-8 ${dim.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                          </svg>
                        );
                      default:
                        return null;
                    }
                  };
                  
                  return (
                    <div key={dim.key} className="relative group p-5 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl">
                      <div className={`absolute inset-0 bg-gradient-to-br ${dim.bgGradient} opacity-0 group-hover:opacity-100 rounded-xl transition-opacity duration-300`}></div>
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-3">
                          <div className={`p-2 bg-gradient-to-br ${dim.gradient} rounded-lg border border-white/20`}>
                            {getIcon()}
                          </div>
                          <Badge className="bg-white/20 backdrop-blur-md border-white/30 text-white px-2 py-1 text-xs">
                            {(breakdown?.weight || 0) * 100}%
                          </Badge>
                        </div>
                        <div className="mb-3">
                          <p className="font-bold text-white text-base mb-1">{dim.label}</p>
                          <p className="text-xs text-white/60 leading-tight">{breakdown?.description}</p>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-white/70 text-sm">Score:</span>
                            <span className={`font-bold text-xl bg-gradient-to-r ${dim.textGradient} bg-clip-text text-transparent`}>
                              {breakdown?.score.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
                            <div 
                              className={`h-full bg-gradient-to-r ${dim.bgGradient} transition-all duration-1000 shadow-lg`}
                              style={{ width: `${breakdown?.score || 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Complétude</CardTitle>
                <button
                  onClick={() => setShowHelp(showHelp === 'distribution' ? null : 'distribution')}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <Info className="h-5 w-5 text-gray-500" />
                </button>
              </div>
              {showHelp === 'distribution' && (
                <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-gray-700">
                  <p className="font-semibold mb-1">ℹ️ Répartition de la Complétude</p>
                  <p className="mb-2">Ce camembert montre le nombre de colonnes selon leur niveau de complétude :</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li><strong>completeness_score = 100 - % de valeurs nulles</strong></li>
                    <li>🟢 Excellent (≥90%) : moins de 10% de valeurs nulles</li>
                    <li>🟡 Bon (70-89%) : 10-30% de valeurs nulles</li>
                    <li>🔴 À améliorer (&lt;70%) : plus de 30% de valeurs nulles</li>
                  </ul>
                </div>
              )}
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-8">
                <ResponsiveContainer width="50%" height={300}>
                  <PieChart>
                    <Pie
                      data={qualityDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={false}
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {qualityDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-4">
                  {qualityDistribution.map((entry, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded shadow-sm" style={{ backgroundColor: entry.color }} />
                        <div>
                          <div className="font-semibold text-gray-900">{entry.name}</div>
                          <div className="text-xs text-gray-600 font-medium">{entry.range}</div>
                          <div className="text-xs text-gray-500 italic">{entry.description}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold text-gray-900">{entry.value}</div>
                        <div className="text-xs text-gray-500">colonnes</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
              <CardTitle>Top 10 - Valeurs Nulles</CardTitle>
                <button
                  onClick={() => setShowHelp(showHelp === 'nulls' ? null : 'nulls')}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <Info className="h-5 w-5 text-gray-500" />
                </button>
              </div>
              {showHelp === 'nulls' && (
                <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-gray-700">
                  <p className="font-semibold mb-1">ℹ️ Valeurs Nulles</p>
                  <p>Cet histogramme montre les 10 colonnes avec le plus de valeurs nulles. Les colonnes sont triées par nombre décroissant de valeurs manquantes.</p>
                </div>
              )}
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={issuesByColumn}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    angle={-45} 
                    textAnchor="end" 
                    height={80}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    label={{ value: 'Nombre de valeurs nulles', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc', borderRadius: '8px' }}
                    formatter={(value: any) => [`${value} valeurs nulles`, '']}
                  />
                  <Bar 
                    dataKey="Valeurs nulles" 
                    fill="#ef4444"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Distribution des Statuts de l'opportunité</CardTitle>
              <div className="flex items-center gap-3">
                <select
                  value={statusColumn}
                  onChange={(e) => setStatusColumn(e.target.value)}
                  className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {profilingData.columns.map(col => (
                    <option key={col.column_name} value={col.column_name}>
                      {col.column_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-8">
              <ResponsiveContainer width="50%" height={400}>
                <PieChart>
                  <Pie
                    data={getStatusDistribution()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={false}
                    innerRadius={80}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {getStatusDistribution().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                <Tooltip />
                </PieChart>
            </ResponsiveContainer>
              <div className="flex-1 space-y-3 max-h-[400px] overflow-y-auto">
                {getStatusDistribution().length > 0 ? (
                  getStatusDistribution().map((entry, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded shadow-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <div>
                          <div className="font-semibold text-gray-900">{entry.name}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">{entry.value}</div>
                        <div className="text-xs text-gray-500">
                          {statusCounts.length > 0 
                            ? `${((entry.value / statusCounts.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(1)}%`
                            : '0%'}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Aucune donnée disponible</p>
                    <p className="text-sm mt-2">Sélectionnez une colonne différente</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top problèmes + actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="relative overflow-hidden border-0 bg-white shadow-2xl">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 opacity-50"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-red-200/20 rounded-full blur-3xl"></div>
            
            <CardHeader className="relative z-10 border-b-2 border-red-100 bg-gradient-to-r from-red-500/10 via-orange-500/10 to-yellow-500/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative p-3 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl shadow-lg">
                    <div className="absolute inset-0 bg-gradient-to-br from-red-400/50 to-orange-400/50 rounded-xl blur-lg"></div>
                    <AlertCircle className="relative h-7 w-7 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-900">Top Problèmes</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">Problèmes de qualité détectés</p>
                </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowConfigModal(true)}
                    className="p-2.5 bg-white/80 backdrop-blur-md hover:bg-white rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-110"
                    title="Configurer les règles métier"
                  >
                    <Search className="h-5 w-5 text-purple-600" />
                  </button>
                <button
                  onClick={() => setShowHelp(showHelp === 'problems' ? null : 'problems')}
                    className="p-2.5 bg-white/80 backdrop-blur-md hover:bg-white rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-110"
                >
                  <HelpCircle className="h-5 w-5 text-gray-600" />
                </button>
                </div>
              </div>
              {showHelp === 'problems' && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-gray-700">
                  <p className="font-semibold mb-2">ℹ️ Règles métier appliquées</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li><strong>Taux de null élevé</strong> : &gt; 10%</li>
                    <li><strong>Unicité insuffisante</strong> : &lt; 95% pour les identifiants</li>
                    <li><strong>Validité faible</strong> : formats invalides (emails, téléphones, IBAN, SIREN)</li>
                    <li><strong>Montants négatifs</strong> : détectés pour amount, ca_annuel, prix</li>
                    <li><strong>Valeurs hors plage</strong> : probability hors [0,100], durée négative</li>
                    <li><strong>Dates aberrantes</strong> : hors scope ±3 ans</li>
                  </ul>
                </div>
              )}
            </CardHeader>
            <CardContent className="relative z-10 p-6">
              {topProblems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200">
                  <div className="relative mb-6">
                    <div className="absolute inset-0 bg-green-400/30 rounded-full blur-xl"></div>
                    <CheckCircle className="relative h-16 w-16 text-green-500" />
                  </div>
                  <p className="font-bold text-xl text-gray-900 mb-2">Aucun problème détecté</p>
                  <p className="text-sm text-gray-600">Vos données sont en excellent état !</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {topProblems.map((p, idx) => (
                    <div 
                      key={p.column} 
                      className="group relative overflow-hidden bg-white border-2 border-gray-200 rounded-xl p-5 hover:border-red-400 hover:shadow-xl transition-all duration-300"
                    >
                      {/* Glow effect on hover */}
                      <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      <div className="relative flex items-start justify-between gap-5">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                              <span className="text-white font-bold text-sm">{idx + 1}</span>
                            </div>
                            <h4 className="font-bold text-gray-900 text-lg truncate">{p.column}</h4>
                            {p.completeness < 50 && (
                              <Badge className="bg-gradient-to-r from-red-500 to-orange-500 text-white border-0 shadow-md px-3 py-1">
                                Critique
                              </Badge>
                            )}
                          </div>
                          <div className="ml-14 space-y-2.5">
                            {p.issues.map((issue, issueIdx) => (
                              <div key={issueIdx} className="flex items-start gap-3 p-2 bg-red-50/50 rounded-lg hover:bg-red-100/50 transition-colors">
                                <span className="text-red-500 mt-0.5 font-bold">•</span>
                                <span className="text-sm text-gray-800 font-medium flex-1">{issue}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-3 flex-shrink-0">
                          <Badge className="bg-gradient-to-r from-red-500 to-orange-500 text-white border-0 shadow-md px-3 py-1.5">
                            {p.severity} issue{p.severity > 1 ? 's' : ''}
                          </Badge>
                          <div className="w-36 space-y-2">
                            <div className="h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                            <div 
                                className="h-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-1000 shadow-lg"
                              style={{ width: `${p.completeness}%` }}
                            />
                          </div>
                            <p className="text-xs font-semibold text-gray-600 text-center">Complétude: {p.completeness.toFixed(1)}%</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 bg-white shadow-2xl">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 opacity-50"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-200/20 rounded-full blur-3xl"></div>
            
            <CardHeader className="relative z-10 border-b-2 border-blue-100 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-indigo-500/10">
              <div className="flex items-center gap-4">
                <div className="relative p-3 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl shadow-lg">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400/50 to-indigo-400/50 rounded-xl blur-lg"></div>
                  <Download className="relative h-7 w-7 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-900">Actions Rapides</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Exports et actions immédiates</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 space-y-4 p-6">
              <div className="space-y-4">
                <Button 
                  onClick={() => downloadAnomalies('nulls')} 
                  disabled={downloading !== 'none'} 
                  className="w-full h-auto py-5 px-5 bg-white border-2 border-red-200 hover:border-red-400 hover:bg-gradient-to-r hover:from-red-50 hover:to-orange-50 transition-all duration-300 shadow-md hover:shadow-xl group"
                  variant="outline"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="relative p-3 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <AlertCircle className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-gray-900 text-base">Valeurs nulles</p>
                        <p className="text-sm text-gray-600 mt-1">Export CSV des lignes incomplètes</p>
                      </div>
                    </div>
                    {downloading === 'nulls' ? (
                      <div className="animate-spin h-6 w-6 border-2 border-gray-300 border-t-red-600 rounded-full" />
                    ) : (
                      <Download className="h-6 w-6 text-red-600 group-hover:scale-110 transition-transform" />
                    )}
                  </div>
                </Button>
                <Button 
                  onClick={() => downloadAnomalies('duplicates')} 
                  disabled={downloading !== 'none'} 
                  className="w-full h-auto py-5 px-5 bg-white border-2 border-orange-200 hover:border-orange-400 hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 transition-all duration-300 shadow-md hover:shadow-xl group"
                  variant="outline"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="relative p-3 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <AlertCircle className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-gray-900 text-base">Doublons</p>
                        <p className="text-sm text-gray-600 mt-1">Export CSV des entrées dupliquées</p>
                      </div>
                    </div>
                    {downloading === 'duplicates' ? (
                      <div className="animate-spin h-6 w-6 border-2 border-gray-300 border-t-orange-600 rounded-full" />
                    ) : (
                      <Download className="h-6 w-6 text-orange-600 group-hover:scale-110 transition-transform" />
                    )}
                  </div>
                </Button>
                <Button 
                  onClick={exportToCSV} 
                  className="w-full h-auto py-5 px-5 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white transition-all duration-300 shadow-lg hover:shadow-xl group"
                >
                  <div className="flex items-center justify-center gap-3">
                    <Download className="h-6 w-6 group-hover:scale-110 transition-transform" />
                    <span className="font-bold text-base">Exporter toutes les colonnes (CSV)</span>
              </div>
                </Button>
                <Button 
                  onClick={exportColumnsWithIssues} 
                  disabled={downloading !== 'none'} 
                  className="w-full h-auto py-5 px-5 bg-white border-2 border-purple-200 hover:border-purple-400 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 transition-all duration-300 shadow-md hover:shadow-xl group"
                  variant="outline"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="relative p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <AlertCircle className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-gray-900 text-base">Colonnes problématiques</p>
                        <p className="text-sm text-gray-600 mt-1">Export CSV des colonnes avec problèmes</p>
                      </div>
                    </div>
                    {downloading === 'issues' ? (
                      <div className="animate-spin h-6 w-6 border-2 border-gray-300 border-t-purple-600 rounded-full" />
                    ) : (
                      <FileText className="h-6 w-6 text-purple-600 group-hover:scale-110 transition-transform" />
                    )}
                  </div>
                </Button>
                <Button 
                  onClick={exportMetricsJSON} 
                  disabled={downloading !== 'none'} 
                  className="w-full h-auto py-5 px-5 bg-white border-2 border-emerald-200 hover:border-emerald-400 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 transition-all duration-300 shadow-md hover:shadow-xl group"
                  variant="outline"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="relative p-3 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <FileJson className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-gray-900 text-base">Exporter métriques (JSON)</p>
                        <p className="text-sm text-gray-600 mt-1">Toutes les métriques au format JSON</p>
                      </div>
                    </div>
                    {downloading === 'json' ? (
                      <div className="animate-spin h-6 w-6 border-2 border-gray-300 border-t-emerald-600 rounded-full" />
                    ) : (
                      <FileJson className="h-6 w-6 text-emerald-600 group-hover:scale-110 transition-transform" />
                    )}
                  </div>
                </Button>
                <Button 
                  onClick={generateHTMLReport} 
                  disabled={downloading !== 'none'} 
                  className="w-full h-auto py-5 px-5 bg-white border-2 border-cyan-200 hover:border-cyan-400 hover:bg-gradient-to-r hover:from-cyan-50 hover:to-blue-50 transition-all duration-300 shadow-md hover:shadow-xl group"
                  variant="outline"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="relative p-3 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <FileCode className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-gray-900 text-base">Générer rapport HTML</p>
                        <p className="text-sm text-gray-600 mt-1">Rapport complet généré côté backend</p>
                      </div>
                    </div>
                    {downloading === 'excel' ? (
                      <div className="animate-spin h-6 w-6 border-2 border-gray-300 border-t-cyan-600 rounded-full" />
                    ) : (
                      <FileCode className="h-6 w-6 text-cyan-600 group-hover:scale-110 transition-transform" />
                    )}
                  </div>
                </Button>
              </div>
              <div className="mt-6 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200 shadow-md">
                <p className="text-sm text-blue-900 font-medium">
                  <span className="text-xl mr-2">💡</span> 
                  <span className="font-semibold">Astuce :</span> Utilisez ces exports pour analyser et nettoyer vos données dans Excel, Python ou partager les métriques avec votre équipe.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Table - Design premium */}
        <Card className="relative overflow-hidden border-0 bg-white shadow-2xl">
          {/* Subtle background */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-50/50 via-white to-blue-50/30"></div>
          
          <CardHeader className="relative z-10 border-b-2 border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50/30">
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl shadow-lg">
                    <Database className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-900">Détails des Colonnes</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">{filteredColumns.length} colonne{filteredColumns.length > 1 ? 's' : ''} trouvée{filteredColumns.length > 1 ? 's' : ''}</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 group">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Rechercher une colonne..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 pr-4 py-3 w-full border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm hover:shadow-md bg-white"
                  />
                </div>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm hover:shadow-md bg-white font-medium"
                >
                  <option value="all">Tous les types</option>
                  <option value="integer">Integer</option>
                  <option value="float">Float</option>
                  <option value="string">String</option>
                  <option value="datetime">Datetime</option>
                  <option value="boolean">Boolean</option>
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="relative z-10 p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-blue-50/30 sticky top-0">
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left p-4">
                      <button 
                        onClick={() => handleSort('column_name')}
                        className="flex items-center gap-2 font-bold text-gray-900 hover:text-blue-600 transition-colors text-sm uppercase tracking-wide"
                      >
                        Colonne
                        {sortConfig?.key === 'column_name' && (
                          <span className="text-blue-600">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="text-left p-4">
                      <button 
                        onClick={() => handleSort('data_type')}
                        className="flex items-center gap-2 font-bold text-gray-900 hover:text-blue-600 transition-colors text-sm uppercase tracking-wide"
                      >
                        Type
                        {sortConfig?.key === 'data_type' && (
                          <span className="text-blue-600">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="text-center p-4">
                      <button 
                        onClick={() => handleSort('completeness_score')}
                        className="flex items-center justify-center gap-2 font-bold text-gray-900 hover:text-blue-600 transition-colors text-sm uppercase tracking-wide mx-auto"
                      >
                        Complétude
                        {sortConfig?.key === 'completeness_score' && (
                          <span className="text-blue-600">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="text-center p-4">
                      <button 
                        onClick={() => handleSort('null_percentage')}
                        className="flex items-center justify-center gap-2 font-bold text-gray-900 hover:text-blue-600 transition-colors text-sm uppercase tracking-wide mx-auto"
                      >
                        % Null
                        {sortConfig?.key === 'null_percentage' && (
                          <span className="text-blue-600">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="text-center p-4">
                      <button 
                        onClick={() => handleSort('unique_percentage')}
                        className="flex items-center justify-center gap-2 font-bold text-gray-900 hover:text-blue-600 transition-colors text-sm uppercase tracking-wide mx-auto"
                      >
                        % Unique
                        {sortConfig?.key === 'unique_percentage' && (
                          <span className="text-blue-600">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </button>
                    </th>
                    <th className="text-center p-4 font-bold text-gray-900 text-sm uppercase tracking-wide">Écart-type</th>
                    <th className="text-center p-4 font-bold text-gray-900 text-sm uppercase tracking-wide">Validation</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredColumns.map((col) => {
                    // Détecter si c'est une colonne de montant
                    const isAmount = col.column_name.toLowerCase().includes('amount') || 
                                   col.column_name.toLowerCase().includes('ca_annuel') ||
                                   col.column_name.toLowerCase().includes('montant');
                    // Détecter si c'est une colonne de date
                    const isDate = col.column_name.toLowerCase().includes('date') || 
                                 col.data_type === 'datetime';
                    
                    return (
                      <tr key={col.column_name} className="border-b border-gray-100 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/30 transition-all duration-200 group">
                        <td className="p-4 font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{col.column_name}</td>
                      <td className="p-4">
                          <Badge variant="outline" className="text-xs font-semibold border-2 bg-white">
                          {col.data_type}
                        </Badge>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className={`font-semibold ${getQualityColor(col.completeness_score)}`}>
                            {col.completeness_score.toFixed(1)}%
                          </div>
                          {col.completeness_score >= 90 ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-yellow-600" />
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <span className={col.null_percentage > 10 ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                          {col.null_percentage.toFixed(1)}%
                        </span>
                      </td>
                        <td className="p-4 text-center">
                          <span className={col.unique_percentage === 100 ? 'text-green-600 font-semibold' : col.unique_percentage >= 95 ? 'text-yellow-600' : 'text-red-600 font-semibold'}>
                        {col.unique_percentage.toFixed(1)}%
                          </span>
                      </td>
                        <td className="p-4 text-center text-gray-700">
                          {isAmount && col.std ? col.std.toFixed(2) : '-'}
                        </td>
                        <td className="p-4 text-center">
                          {isDate && col.date_validity_pct !== undefined && col.date_validity_pct !== null ? (
                            <div className={`font-semibold ${col.date_validity_pct >= 90 ? 'text-green-600' : col.date_validity_pct >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                              {col.date_validity_pct.toFixed(1)}%
                        </div>
                          ) : '-'}
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredColumns.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  Aucune colonne trouvée correspondant à votre recherche
                </div>
              )}
            </div>
          </CardContent>
        </Card>

            {/* Fin Overview */}
            </>
            )}

            {activeSection === 'columns' && (
              <>
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Détails des Colonnes</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-4">Colonne</th>
                            <th className="text-left p-4">Type</th>
                            <th className="text-center p-4">Complétude</th>
                            <th className="text-center p-4">% Null</th>
                            <th className="text-center p-4">% Unique</th>
                            <th className="text-center p-4">Écart-type</th>
                            <th className="text-center p-4">Validation</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredColumns.map((col) => {
                            const isAmount = col.column_name.toLowerCase().includes('amount') || col.column_name.toLowerCase().includes('ca_annuel') || col.column_name.toLowerCase().includes('montant');
                            const isDate = col.column_name.toLowerCase().includes('date') || col.data_type === 'datetime';
                            return (
                              <tr key={col.column_name} className="border-b hover:bg-gray-50 transition-colors">
                                <td className="p-4 font-medium">{col.column_name}</td>
                                <td className="p-4"><Badge variant="outline" className="text-xs">{col.data_type}</Badge></td>
                                <td className="p-4 text-center"><span className={`font-semibold ${getQualityColor(col.completeness_score)}`}>{col.completeness_score.toFixed(1)}%</span></td>
                                <td className="p-4 text-center"><span className={col.null_percentage > 10 ? 'text-red-600 font-semibold' : 'text-gray-700'}>{col.null_percentage.toFixed(1)}%</span></td>
                                <td className="p-4 text-center"><span className={col.unique_percentage === 100 ? 'text-green-600 font-semibold' : col.unique_percentage >= 95 ? 'text-yellow-600' : 'text-red-600 font-semibold'}>{col.unique_percentage.toFixed(1)}%</span></td>
                                <td className="p-4 text-center text-gray-700">{isAmount && col.std ? col.std.toFixed(2) : '-'}</td>
                                <td className="p-4 text-center">{isDate && col.date_validity_pct !== undefined && col.date_validity_pct !== null ? (<span className={`font-semibold ${col.date_validity_pct >= 90 ? 'text-green-600' : col.date_validity_pct >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>{col.date_validity_pct.toFixed(1)}%</span>) : '-'}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {activeSection === 'issues' && (
              <>
                <Card className="border-2">
                  <CardHeader className="border-b bg-gradient-to-r from-red-50 to-orange-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 rounded-lg">
                          <AlertCircle className="h-6 w-6 text-red-600" />
                        </div>
                        <CardTitle className="text-xl">Top Problèmes</CardTitle>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    {topProblems.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                        <CheckCircle className="h-12 w-12 mb-4 text-green-500" />
                        <p className="font-semibold">Aucun problème détecté</p>
                        <p className="text-sm">Vos données sont en excellent état !</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {topProblems.map((p, idx) => (
                          <div key={p.column} className="group relative overflow-hidden border-2 border-gray-200 rounded-lg p-4 hover:border-red-300 hover:shadow-lg transition-all duration-300 bg-white">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <div className="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                    <span className="text-red-600 font-bold text-sm">{idx + 1}</span>
                                  </div>
                                  <h4 className="font-bold text-gray-900 text-base">{p.column}</h4>
                                </div>
                                <div className="ml-11 space-y-2">
                                  {p.issues.map((issue, issueIdx) => (
                                    <div key={issueIdx} className="flex items-start gap-2">
                                      <span className="text-red-500 mt-1">•</span>
                                      <span className="text-sm text-gray-700">{issue}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">{p.severity} issue{p.severity > 1 ? 's' : ''}</Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {activeSection === 'trends' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Tendances de qualité (coming soon)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">Visualisations temporelles et alertes seront ajoutées ici.</p>
                  </CardContent>
                </Card>
              </>
            )}

            {activeSection === 'reports' && (
              <>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={exportToCSV}>
                    <Download className="mr-2 h-4 w-4" />
                    Exporter CSV
                  </Button>
                  <Button onClick={() => setShowPublishModal(true)} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                    <Upload className="mr-2 h-4 w-4" />
                    Publier Data Galaxy
                  </Button>
                </div>
              </>
            )}

            {activeSection === 'settings' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Configuration</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={() => setShowConfigModal(true)}>Ouvrir la configuration des règles métier</Button>
                  </CardContent>
                </Card>
              </>
            )}

        </div>

        {/* Modal Data Galaxy */}
        {showPublishModal && (
          <div className="fixed inset-0 bg-gradient-to-br from-blue-900/50 via-purple-900/50 to-pink-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in-0 duration-300">
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border-2 border-purple-100 overflow-hidden animate-in zoom-in-95 duration-300">
              {/* Header gradient */}
              <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Upload className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">Publier dans Data Galaxy</h2>
                      <p className="text-sm text-white/80">Synchroniser les métadonnées de qualité des données</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowPublishModal(false);
                      setDataGalaxyToken('');
                      setDataGalaxyResourceId('');
                    }}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <AlertCircle className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6 bg-gray-50">
                {/* Score d'opportunité à publier */}
                {profilingData.opportunity_score && (
                  <div className="bg-gradient-to-r from-purple-100 to-blue-100 border-2 border-purple-300 rounded-xl p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <TrendingUp className="h-8 w-8 text-purple-600" />
                        <div>
                          <h3 className="text-lg font-bold text-purple-900">Score d'Opportunité à Publier</h3>
                          <p className="text-sm text-purple-700">Ce score sera envoyé dans les métadonnées Data Galaxy</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-4xl font-bold text-purple-600">
                          {profilingData.opportunity_score.opportunity_score.toFixed(1)}%
                        </div>
                        <div className="text-xs text-purple-500">Confiance: {profilingData.opportunity_score.confidence_level}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <div className="bg-white rounded-lg p-3 border border-purple-200">
                        <div className="text-xs text-gray-600 mb-1">Complétude</div>
                        <div className="text-2xl font-bold text-blue-600">
                          {profilingData.opportunity_score.breakdown.completeness.score.toFixed(1)}%
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-purple-200">
                        <div className="text-xs text-gray-600 mb-1">Validité</div>
                        <div className="text-2xl font-bold text-emerald-600">
                          {profilingData.opportunity_score.breakdown.validity.score.toFixed(1)}%
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-purple-200">
                        <div className="text-xs text-gray-600 mb-1">Unicité</div>
                        <div className="text-2xl font-bold text-amber-600">
                          {profilingData.opportunity_score.breakdown.uniqueness.score.toFixed(1)}%
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-purple-200">
                        <div className="text-xs text-gray-600 mb-1">Cohérence</div>
                        <div className="text-2xl font-bold text-purple-600">
                          {profilingData.opportunity_score.breakdown.consistency.score.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                      <p className="text-xs font-semibold text-purple-900 mb-1">📝 Interprétation:</p>
                      <p className="text-xs text-purple-700">{profilingData.opportunity_score.interpretation}</p>
                    </div>
                  </div>
                )}

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div className="text-sm text-blue-800">
                      <p className="font-semibold mb-1">ℹ️ À propos de la publication</p>
                      <p>Les métadonnées de qualité (scores Complétude, Validité, Unicité, Cohérence, Fraîcheur) seront ajoutées à la description de la table dans Data Galaxy.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      🔐 Token Data Galaxy <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      value={dataGalaxyToken}
                      onChange={(e) => setDataGalaxyToken(e.target.value)}
                      placeholder="Ex: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                    />
                    <p className="text-xs text-gray-500 mt-1 ml-1">Générez un token depuis l'onglet "Security" de votre profil Data Galaxy</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      📊 Nom de la table
                    </label>
                    <input
                      type="text"
                      value={dataGalaxyResourceId || profilingData.table_name}
                      onChange={(e) => setDataGalaxyResourceId(e.target.value)}
                      placeholder={profilingData.table_name}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                    <p className="text-xs text-gray-500 mt-1 ml-1">Nom exact de la table dans Data Galaxy</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => {
                      setPublishTarget('data-galaxy');
                      handlePublish();
                    }}
                    disabled={publishing || !dataGalaxyToken}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                  >
                    {publishing ? (
                      <span className="flex items-center justify-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Publication en cours...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Upload className="h-4 w-4" />
                        Publier les métadonnées
                      </span>
                    )}
                  </Button>
                  <Button
                    onClick={() => {
                      setShowPublishModal(false);
                      setDataGalaxyToken('');
                      setDataGalaxyResourceId('');
                    }}
                    variant="outline"
                    disabled={publishing}
                    className="flex-1 border-2 font-semibold py-3 hover:bg-gray-100"
                  >
                    Annuler
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Configuration Règles Métier */}
        {showConfigModal && (
          <div className="fixed inset-0 bg-gradient-to-br from-purple-900/50 via-blue-900/50 to-pink-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in-0 duration-300">
            <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border-2 border-purple-100 overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
              {/* Header gradient */}
              <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <AlertCircle className="h-6 w-6" />
      </div>
                    <div>
                      <h2 className="text-2xl font-bold">Configuration des Règles Métier</h2>
                      <p className="text-sm text-white/80">Personnalisez les seuils de détection des problèmes</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowConfigModal(false)}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <AlertCircle className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6 bg-gray-50">
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-purple-600 mt-0.5" />
                    <div className="text-sm text-purple-800">
                      <p className="font-semibold mb-1">ℹ️ À propos de la configuration</p>
                      <p>Modifiez les seuils pour personnaliser la détection des problèmes de qualité. Les règles activées seront appliquées au prochain profiling.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {customRules.map((rule, index) => (
                    <div key={rule.type} className="bg-white rounded-lg border-2 p-4 hover:border-purple-300 transition-all">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={rule.enabled}
                            onChange={(e) => {
                              const newRules = [...customRules];
                              newRules[index].enabled = e.target.checked;
                              setCustomRules(newRules);
                            }}
                            className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                          />
                          <label className="font-semibold text-gray-900 text-sm">{rule.label}</label>
                        </div>
                        <Badge className={rule.enabled ? 'bg-green-100 text-green-700 border-green-300' : 'bg-gray-100 text-gray-700 border-gray-300'}>
                          {rule.enabled ? 'Activée' : 'Désactivée'}
                        </Badge>
                      </div>
                      {rule.enabled && (
                        <div className="ml-8">
                          {typeof rule.value === 'boolean' ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={rule.value}
                                onChange={(e) => {
                                  const newRules = [...customRules];
                                  newRules[index].value = e.target.checked;
                                  setCustomRules(newRules);
                                }}
                                className="w-4 h-4 text-purple-600 rounded"
                              />
                              <span className="text-sm text-gray-600">Activer cette détection</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-4">
                              <input
                                type={rule.type.includes('scope') ? 'number' : 'number'}
                                value={rule.value}
                                onChange={(e) => {
                                  const newRules = [...customRules];
                                  newRules[index].value = Number(e.target.value);
                                  setCustomRules(newRules);
                                }}
                                min="0"
                                max={rule.type.includes('date') ? "10" : rule.type.includes('uniqueness') ? "100" : rule.type.includes('validity') ? "100" : "100"}
                                className="px-3 py-2 border-2 border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 w-24"
                              />
                              <span className="text-sm text-gray-500">
                                {rule.type.includes('null') ? 'Seuil en %' : 
                                 rule.type.includes('uniqueness') ? 'Unicité minimale requise' :
                                 rule.type.includes('validity') ? 'Validité minimale requise' :
                                 rule.type.includes('date') ? 'Nombre d\'années de tolérance' : ''}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => {
                      // Ici on enregistrerait les règles dans le backend ou le localStorage
                      localStorage.setItem('custom_business_rules', JSON.stringify(customRules));
                      setShowConfigModal(false);
                      alert('Configuration sauvegardée ! Appliquez les modifications au prochain profiling.');
                    }}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all"
                  >
                    <CheckCircle className="mr-2 h-4 w-4 inline" />
                    Sauvegarder
                  </Button>
                  <Button
                    onClick={() => setShowConfigModal(false)}
                    variant="outline"
                    className="flex-1 border-2 font-semibold py-3 hover:bg-gray-100"
                  >
                    Annuler
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
          </div>
        </div>

      {/* Modal de publication */}
      {showPublishModal && profilingData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full border border-gray-200 max-h-[85vh] overflow-hidden">
            <div className="max-h-[85vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Publier les métadonnées</h2>
              <p className="text-sm text-gray-600 mt-1">Choisissez la destination de publication</p>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Sélection de la cible */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Destination</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => {
                      setPublishTarget('data-galaxy');
                      setConnectionStatus('idle');
                      setAvailableTables([]);
                      setSelectedPublishTable(null);
                    }}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      publishTarget === 'data-galaxy'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-semibold text-gray-900">Data Galaxy</div>
                    <div className="text-xs text-gray-600 mt-1">Catalogue d'entreprise</div>
                  </button>
                  <button
                    onClick={() => {
                      setPublishTarget('coalesce-catalog');
                      setConnectionStatus('idle');
                      setAvailableTables([]);
                      setSelectedPublishTable(null);
                    }}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      publishTarget === 'coalesce-catalog'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-semibold text-gray-900">Coalesce Catalog</div>
                    <div className="text-xs text-gray-600 mt-1">Catalogue de données</div>
                  </button>
                </div>
              </div>

              {/* Formulaire Data Galaxy */}
              {publishTarget === 'data-galaxy' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Token API Data Galaxy
                    </label>
                    <input
                      type="password"
                      value={dataGalaxyToken}
                      onChange={(e) => {
                        setDataGalaxyToken(e.target.value);
                        clearTimeout((window as any).dataGalaxyTimeout);
                        (window as any).dataGalaxyTimeout = setTimeout(() => {
                          if (e.target.value.length >= 10) {
                            testDataGalaxyConnection();
                          }
                        }, 1000);
                      }}
                      placeholder="Entrez votre token Data Galaxy"
                      className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <Button
                      onClick={testDataGalaxyConnection}
                      disabled={!dataGalaxyToken || testingConnection}
                      variant="outline"
                      size="sm"
                      className="whitespace-nowrap"
                    >
                      {testingConnection ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        'Tester'
                      )}
                    </Button>
                  </div>
                  {connectionStatus !== 'idle' && (
                    <div className={`mt-2 px-3 py-2 rounded-lg text-sm ${
                      connectionStatus === 'success' ? 'bg-green-50 text-green-700 border border-green-200' :
                      connectionStatus === 'error' ? 'bg-red-50 text-red-700 border border-red-200' :
                      'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}>
                      {connectionMessage}
                    </div>
                  )}
                  
                  {/* Explorateur Data Galaxy (4 panneaux) */}
                  <DGExplorerSection
                    token={dataGalaxyToken}
                    onPickStructure={(item) => {
                      setSelectedPublishTable({ id: item.id, name: item.name });
                      setDataGalaxyResourceId(item.name);
                      fetchTableInfo(item.id, item.name);
                    }}
                  />

                  {/* Liste des tables (supprimée: remplacée par le navigateur DG) */}
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Resource ID (optionnel, si non sélectionné ci-dessus)
                    </label>
                    <input
                      type="text"
                      value={dataGalaxyResourceId}
                      onChange={(e) => {
                        setDataGalaxyResourceId(e.target.value);
                        setSelectedPublishTable(null);
                      }}
                      placeholder={profilingData?.table_name || ''}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                      {profilingData && (
                        <p className="text-xs text-gray-500 mt-1">Par défaut: {profilingData.table_name}</p>
                      )}
                  </div>
                  
                  {/* Section où publier - visible seulement si table sélectionnée */}
                  {selectedPublishTable && (
                    <div className="mt-6 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-blue-500 rounded-lg">
                          <CheckCircle className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">Table sélectionnée : {selectedPublishTable.name}</h3>
                          <p className="text-xs text-gray-600">Le score d'opportunité sera publié dans la description de cette table</p>
                        </div>
                      </div>
                      
                      {loadingTableInfo ? (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>Chargement de la description actuelle...</span>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* Description actuelle */}
                          {tableCurrentDescription && (
                            <div>
                              <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">📄 Description actuelle</label>
                              <div className="p-3 bg-white rounded-lg border border-gray-300 max-h-32 overflow-y-auto">
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{tableCurrentDescription}</p>
                              </div>
                            </div>
                          )}
                          
                          {/* Liste des champs/colonnes */}
                          {tableColumns.length > 0 && (
                            <div>
                              <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">
                                📋 Champs de la table ({tableColumns.length})
                              </label>
                              <div className="p-3 bg-white rounded-lg border border-gray-300 max-h-48 overflow-y-auto">
                                <div className="space-y-2">
                                  {tableColumns.map((col, idx) => (
                                    <div key={idx} className="flex items-start gap-2 py-2 border-b border-gray-100 last:border-0">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                          <span className="font-semibold text-gray-900">{col.name}</span>
                                          {col.type && (
                                            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                                              {col.type}
                                            </span>
                                          )}
                                        </div>
                                        {col.description && (
                                          <p className="text-xs text-gray-500 mt-1">{col.description}</p>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {/* Nouvelle description */}
                          {profilingData?.opportunity_score && (
                            <div>
                              <label className="block text-xs font-semibold text-blue-600 mb-2 uppercase">✨ Nouvelle description (après publication)</label>
                              <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-400 max-h-48 overflow-y-auto">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <div className="px-2 py-1 bg-blue-500 text-white text-xs font-bold rounded">NOUVEAU</div>
                                    <span className="text-sm font-bold text-gray-900">
                                      🎯 Score d'Opportunité: {profilingData.opportunity_score.opportunity_score.toFixed(1)}%
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-700">{profilingData.opportunity_score.interpretation}</p>
                                  <div className="text-xs text-gray-500 border-t border-blue-200 pt-2 mt-2">
                                    <div>📊 Enregistrements analysés: {profilingData.total_records.toLocaleString()}</div>
                                    <div>🔒 Niveau de confiance: {profilingData.opportunity_score.confidence_level}</div>
                                    <div>📅 Profiling: {new Date(profilingData.profile_date).toLocaleDateString('fr-FR')}</div>
                                  </div>
                                  {tableCurrentDescription && (
                                    <div className="mt-2 pt-2 border-t border-blue-200">
                                      <p className="text-xs text-gray-500 italic line-through opacity-60">
                                        {tableCurrentDescription.substring(0, 100)}{tableCurrentDescription.length > 100 ? '...' : ''}
                                      </p>
                                      <p className="text-xs text-blue-600 mt-1">← Cette description sera remplacée</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Aperçu simple si pas de table sélectionnée */}
                  {!selectedPublishTable && profilingData?.opportunity_score && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="text-sm font-semibold text-gray-700 mb-2">📋 Aperçu de la publication:</div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>🎯 Score d'Opportunité: <span className="font-bold">{profilingData.opportunity_score.opportunity_score.toFixed(1)}%</span></div>
                        <div className="text-xs text-gray-500">{profilingData.opportunity_score.interpretation}</div>
                        <div className="text-xs text-amber-600 mt-2">⚠️ Sélectionnez une table ci-dessus pour voir où sera publiée la modification</div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Formulaire Coalesce Catalog */}
              {publishTarget === 'coalesce-catalog' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Token API Coalesce Catalog
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        value={coalesceToken}
                        onChange={(e) => {
                          setCoalesceToken(e.target.value);
                          clearTimeout((window as any).coalesceTimeout);
                          (window as any).coalesceTimeout = setTimeout(() => {
                            if (e.target.value.length >= 10) {
                              testCoalesceConnection();
                            }
                          }, 1000);
                        }}
                        placeholder="Entrez votre token Coalesce Catalog"
                        className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <Button
                        onClick={testCoalesceConnection}
                        disabled={!coalesceToken || testingConnection}
                        variant="outline"
                        size="sm"
                        className="whitespace-nowrap"
                      >
                        {testingConnection ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          'Tester'
                        )}
                      </Button>
                      <Button
                        onClick={async () => {
                          if (!coalesceToken) {
                            alert('Veuillez d\'abord saisir votre token');
                            return;
                          }
                          setShowSchemaExplorer(true);
                          setLoadingSchema(true);
                          setSchemaInfo(null);
                          
                          try {
                            const res = await fetch('/api/explore-coalesce-schema', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ token: coalesceToken, table_id: selectedPublishTable?.id || '' })
                            });
                            
                            if (!res.ok) {
                              throw new Error(`HTTP ${res.status}`);
                            }
                            
                            const data = await res.json();
                            
                            if (data.success && data.schema_info) {
                              const schemaData = {
                                ...data.schema_info,
                                note: data.note || data.schema_info?.note || ''
                              };
                              setSchemaInfo(schemaData);
                            } else {
                              alert(`Erreur: ${data.message || data.error || 'Réponse invalide'}`);
                              setSchemaInfo(null);
                            }
                          } catch (e: any) {
                            alert(`Erreur: ${e.message}`);
                            setSchemaInfo(null);
                          } finally {
                            setLoadingSchema(false);
                          }
                        }}
                        disabled={!coalesceToken || loadingSchema}
                        variant="outline"
                        size="sm"
                        className="whitespace-nowrap"
                        title="Explorer le schéma GraphQL pour voir les champs disponibles"
                      >
                        {loadingSchema ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Search className="h-4 w-4 mr-1" />
                            Schéma
                          </>
                        )}
                      </Button>
                    </div>
                    {connectionStatus !== 'idle' && (
                      <div className={`mt-2 px-3 py-2 rounded-lg text-sm ${
                        connectionStatus === 'success' ? 'bg-green-50 text-green-700 border border-green-200' :
                        connectionStatus === 'error' ? 'bg-red-50 text-red-700 border border-red-200' :
                        'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {connectionMessage}
                      </div>
                    )}
                  </div>
                  
                  {/* Liste des tables (supprimée: sélection via recherche Coalesce) */}
                  
                  {/* Explorateur de schéma GraphQL - Coalesce Catalog uniquement */}
                  {showSchemaExplorer && (
                    <div className="mt-4 p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border-2 border-purple-200">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-bold text-gray-900">
                          🔍 Explorateur de Schéma GraphQL
                        </h4>
                        <button
                          onClick={() => {
                            setShowSchemaExplorer(false);
                            setSchemaInfo(null);
                          }}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      
                      {loadingSchema ? (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>Chargement du schéma...</span>
                        </div>
                      ) : schemaInfo ? (
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                          
                          {/* Note sur l'introspection désactivée */}
                          {schemaInfo.note && (
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 text-xs text-amber-700">
                              ⚠️ {schemaInfo.note}
                            </div>
                          )}
                          
                          {/* Structure de la table récupérée */}
                          {schemaInfo.table_structure ? (
                            <div className="bg-white p-3 rounded-lg border border-blue-200">
                              <div className="font-semibold text-blue-700 mb-2">
                                📊 Structure de la table (exemple)
                              </div>
                              <div className="text-xs text-gray-600 mb-2">
                                Champs disponibles dans la réponse getTables:
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {schemaInfo.table_structure.available_fields_in_response?.map((field: string, idx: number) => (
                                  <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                                    {field}
                                  </span>
                                ))}
                              </div>
                              {schemaInfo.table_structure.sample && (
                                <details className="mt-3">
                                  <summary className="text-xs text-gray-500 cursor-pointer">Voir l'exemple complet</summary>
                                  <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto max-h-32">
                                    {JSON.stringify(schemaInfo.table_structure.sample, null, 2)}
                                  </pre>
                                </details>
                              )}
                            </div>
                          ) : (
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-2 text-xs text-gray-600">
                              ℹ️ Aucune structure de table récupérée
                            </div>
                          )}
                          
                          {/* UpdateTableInput - selon la documentation */}
                          {schemaInfo.documented_fields?.UpdateTableInput ? (
                            <div className="bg-white p-3 rounded-lg border border-purple-200">
                              <div className="font-semibold text-purple-700 mb-2">
                                📋 Type: UpdateTableInput
                              </div>
                              <div className="text-xs text-gray-500 mb-2">
                                Champs documentés (selon la doc API):
                              </div>
                              <div className="space-y-2">
                                {schemaInfo.documented_fields.UpdateTableInput.fields.map((field: any, idx: number) => (
                                  <div key={idx} className="text-sm border-l-2 border-purple-300 pl-2">
                                    <div className="font-mono text-gray-900">
                                      <span className="font-semibold">{field.name}</span>
                                      <span className={`ml-2 px-1.5 py-0.5 rounded text-xs ${
                                        field.required 
                                          ? 'bg-red-100 text-red-700' 
                                          : 'bg-gray-100 text-gray-600'
                                      }`}>
                                        {field.required ? 'requis' : 'optionnel'}
                                      </span>
                                      <span className="text-gray-500 ml-2">
                                        ({field.type})
                                      </span>
                                    </div>
                                    {field.description && (
                                      <div className="text-xs text-gray-600 mt-1">{field.description}</div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-2 text-xs text-gray-600">
                              ⚠️ UpdateTableInput non trouvé dans les champs documentés
                            </div>
                          )}
                          
                          {/* UpdateTableDescriptionInput - selon la documentation */}
                          {schemaInfo.documented_fields?.UpdateTableDescriptionInput ? (
                            <div className="bg-white p-3 rounded-lg border border-indigo-200">
                              <div className="font-semibold text-indigo-700 mb-2">
                                📝 Type: UpdateTableDescriptionInput
                              </div>
                              <div className="text-xs text-gray-500 mb-2">
                                Champs documentés (selon la doc API):
                              </div>
                              <div className="space-y-2">
                                {schemaInfo.documented_fields.UpdateTableDescriptionInput.fields.map((field: any, idx: number) => (
                                  <div key={idx} className="text-sm border-l-2 border-indigo-300 pl-2">
                                    <div className="font-mono text-gray-900">
                                      <span className="font-semibold">{field.name}</span>
                                      <span className={`ml-2 px-1.5 py-0.5 rounded text-xs ${
                                        field.required 
                                          ? 'bg-red-100 text-red-700' 
                                          : 'bg-gray-100 text-gray-600'
                                      }`}>
                                        {field.required ? 'requis' : 'optionnel'}
                                      </span>
                                      <span className="text-gray-500 ml-2">
                                        ({field.type})
                                      </span>
                                    </div>
                                    {field.description && (
                                      <div className="text-xs text-gray-600 mt-1">{field.description}</div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-2 text-xs text-gray-600">
                              ⚠️ UpdateTableDescriptionInput non trouvé dans les champs documentés
                            </div>
                          )}
                          
                          {/* Info sur l'utilisation */}
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <div className="text-sm font-semibold text-blue-900 mb-2">💡 Utilisation</div>
                            <div className="text-xs text-blue-800 space-y-1">
                              <p>• Le champ <code className="bg-blue-100 px-1 rounded">externalDescription</code> dans <code className="bg-blue-100 px-1 rounded">UpdateTableInput</code> est utilisé pour publier le score d'opportunité</p>
                              <p>• Il s'agit d'un champ optionnel de type string</p>
                              <p>• La publication utilise la mutation <code className="bg-blue-100 px-1 rounded">updateTables</code> avec ce champ</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-600 italic p-3 bg-gray-50 border border-gray-200 rounded-lg">
                          💡 Cliquez sur "Schéma" pour charger les informations sur les champs disponibles
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Resource ID (optionnel, si non sélectionné ci-dessus)
                    </label>
                    <input
                      type="text"
                      value={coalesceResourceId}
                      onChange={(e) => {
                        setCoalesceResourceId(e.target.value);
                        setSelectedPublishTable(null);
                        setCoalesceTableId('');
                      }}
                      placeholder={profilingData?.table_name ?? ''}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    {profilingData && (
                      <p className="text-xs text-gray-500 mt-1">Par défaut: {profilingData.table_name}</p>
                    )}
                  </div>
                  
                  {/* Section où publier - visible seulement si table sélectionnée */}
                  {selectedPublishTable && (
                    <div className="mt-6 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-blue-500 rounded-lg">
                          <CheckCircle className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">Table sélectionnée : {selectedPublishTable.name}</h3>
                          <p className="text-xs text-gray-600">Le score d'opportunité sera publié dans la description de cette table</p>
                        </div>
                      </div>
                      
                      {loadingTableInfo ? (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>Chargement de la description actuelle...</span>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* Description actuelle */}
                          {tableCurrentDescription && (
                            <div>
                              <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">📄 Description actuelle</label>
                              <div className="p-3 bg-white rounded-lg border border-gray-300 max-h-32 overflow-y-auto">
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{tableCurrentDescription}</p>
                              </div>
                            </div>
                          )}
                          
                          {/* Nouvelle description */}
                          {profilingData?.opportunity_score && (
                            <div>
                              <label className="block text-xs font-semibold text-blue-600 mb-2 uppercase">✨ Nouvelle description (après publication)</label>
                              <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-400 max-h-48 overflow-y-auto">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <div className="px-2 py-1 bg-blue-500 text-white text-xs font-bold rounded">NOUVEAU</div>
                                    <span className="text-sm font-bold text-gray-900">
                                      🎯 Score d'Opportunité: {profilingData.opportunity_score.opportunity_score.toFixed(1)}%
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-700">{profilingData.opportunity_score.interpretation}</p>
                                  <div className="text-xs text-gray-500 border-t border-blue-200 pt-2 mt-2">
                                    <div>📊 Enregistrements analysés: {profilingData.total_records.toLocaleString()}</div>
                                    <div>🔒 Niveau de confiance: {profilingData.opportunity_score.confidence_level}</div>
                                    <div>📅 Profiling: {new Date(profilingData.profile_date).toLocaleDateString('fr-FR')}</div>
                                  </div>
                                  {tableCurrentDescription && (
                                    <div className="mt-2 pt-2 border-t border-blue-200">
                                      <p className="text-xs text-gray-500 italic line-through opacity-60">
                                        {tableCurrentDescription.substring(0, 100)}{tableCurrentDescription.length > 100 ? '...' : ''}
                                      </p>
                                      <p className="text-xs text-blue-600 mt-1">← Cette description sera remplacée</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Aperçu simple si pas de table sélectionnée */}
                  {!selectedPublishTable && profilingData?.opportunity_score && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="text-sm font-semibold text-gray-700 mb-2">📋 Aperçu de la publication:</div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>🎯 Score d'Opportunité: <span className="font-bold">{profilingData.opportunity_score.opportunity_score.toFixed(1)}%</span></div>
                        <div className="text-xs text-gray-500">{profilingData.opportunity_score.interpretation}</div>
                        <div className="text-xs text-amber-600 mt-2">⚠️ Sélectionnez une table ci-dessus pour voir où sera publiée la modification</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowPublishModal(false)}
                disabled={publishing}
                className="px-6"
              >
                Annuler
              </Button>
              <Button
                onClick={handlePublish}
                disabled={publishing || (publishTarget === 'data-galaxy' ? !dataGalaxyToken || connectionStatus === 'error' : !coalesceToken || connectionStatus === 'error')}
                className="px-6 bg-gradient-to-r from-gray-700 to-gray-900 hover:from-gray-800 hover:to-gray-950 text-white"
              >
                {publishing ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Publication...
                  </>
                ) : (
                  'Publier'
                )}
              </Button>
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
