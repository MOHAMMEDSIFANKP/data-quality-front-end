import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
        <div className="text-center mb-20">
          <div className="inline-block mb-6">
            <div className="bg-blue-50 px-4 py-2 rounded-full text-sm text-blue-700 font-medium">
              Suez Data Platform
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-light text-gray-900 mb-6 tracking-tight leading-tight">
            Qualité des données
            <br />
            <span className="font-normal">en temps réel</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed font-light mb-12">
            Analysez et surveillez la qualité de vos données BigQuery avec des métriques automatiques et des dashboards interactifs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="px-8 py-4 bg-blue-600 text-white text-base font-medium hover:bg-blue-700 transition-all duration-200 inline-flex items-center justify-center gap-2"
            >
              Accéder au dashboard
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              href="/dashboard"
              className="px-8 py-4 border border-gray-300 text-gray-700 text-base font-medium hover:bg-gray-50 transition-all duration-200 inline-flex items-center justify-center"
            >
              Voir la documentation
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-24 border-t border-b border-gray-200 py-12">
          <Stat number="100%" label="Tables analysées" />
          <Stat number="24/7" label="Monitoring continu" />
          <Stat number="<1s" label="Temps de réponse" />
          <Stat number="BigQuery" label="Source de données" />
        </div>

        {/* Features */}
        <div className="mb-24">
          <h2 className="text-3xl font-light text-gray-900 mb-12 text-center">Fonctionnalités</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <FeatureBlock
              icon="📊"
              title="Profiling automatisé"
              items={[
                "Analyse de toutes les colonnes",
                "Métriques de complétude et d'unicité",
                "Détection des valeurs manquantes",
                "Statistiques descriptives"
              ]}
            />
            <FeatureBlock
              icon="🔍"
              title="Détection d'anomalies"
              items={[
                "Identification des valeurs aberrantes",
                "Détection des doublons",
                "Validation des formats",
                "Alertes automatiques"
              ]}
            />
            <FeatureBlock
              icon="📈"
              title="Reporting visuel"
              items={[
                "Graphiques interactifs",
                "Tableaux de bord personnalisables",
                "Export en CSV/PDF",
                "Historique des analyses"
              ]}
            />
            <FeatureBlock
              icon="⚙️"
              title="Intégration"
              items={[
                "API REST complète",
                "Connecteur BigQuery",
                "Webhooks pour alertes",
                "Documentation OpenAPI"
              ]}
            />
          </div>
        </div>

        {/* How it works */}
        <div className="bg-gray-50 rounded-2xl p-12 mb-24">
          <h2 className="text-3xl font-light text-gray-900 mb-12 text-center">Comment ça fonctionne</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Step number="1" title="Connexion" description="Se connecte automatiquement à vos datasets BigQuery et scanne les tables disponibles." />
            <Step number="2" title="Analyse" description="Analyse chaque colonne avec plus de 15 métriques de qualité pour identifier les problèmes." />
            <Step number="3" title="Visualisation" description="Présente les résultats dans un dashboard interactif avec graphiques et statistiques." />
          </div>
        </div>

        {/* CTA Final */}
        <div className="text-center">
          <h2 className="text-3xl font-light text-gray-900 mb-6">
            Prêt à commencer ?
          </h2>
          <p className="text-gray-600 mb-8 max-w-xl mx-auto">
            Accédez au dashboard pour analyser vos premières tables et découvrir les insights sur la qualité de vos données.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white text-base font-medium hover:bg-blue-700 transition-all duration-200"
          >
            Commencer maintenant
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}

function Stat({ number, label }: { number: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-light text-blue-600 mb-2">{number}</div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  );
}

function FeatureBlock({ icon, title, items }: { icon: string; title: string; items: string[] }) {
  return (
    <div className="border border-gray-200 rounded-lg p-8 hover:shadow-md transition-shadow duration-200">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-medium text-gray-900 mb-6">{title}</h3>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
            <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Step({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 text-white text-xl font-medium mb-4">
        {number}
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-3">{title}</h3>
      <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}