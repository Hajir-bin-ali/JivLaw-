import React, {Component, Suspense, lazy, useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {I18nProvider} from './i18n';
import './index.css';

const AdminSecurityDashboard = lazy(() => import('./components/AdminSecurityDashboard.tsx'));
const GeoNamesImportPage = lazy(() => import('./components/GeoNamesImportPage.tsx'));

type TopRoute = 'app' | 'admin' | 'import-geonames';

function resolveTopRoute(): TopRoute {
  if (typeof window === 'undefined') return 'app';
  const rawPath = window.location.pathname || '/';
  const normalizedPath = rawPath.replace(/\/+$/, '') || '/';
  const hash = window.location.hash || '';
  const params = new URLSearchParams(window.location.search || '');
  const pageParam = (params.get('page') || '').trim().toLowerCase();

  if (normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')) {
    return 'admin';
  }
  if (
    normalizedPath === '/import-geonames' ||
    normalizedPath.startsWith('/import-geonames/') ||
    hash === '#/import-geonames' ||
    hash.startsWith('#/import-geonames/') ||
    pageParam === 'import-geonames'
  ) {
    return 'import-geonames';
  }
  return 'app';
}

interface RouteErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class RouteErrorBoundary extends Component<
  {children: React.ReactNode},
  RouteErrorBoundaryState
> {
  state: RouteErrorBoundaryState = {hasError: false, message: ''};

  static getDerivedStateFromError(error: unknown): RouteErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Terjadi kesalahan saat memuat halaman.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B1120] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-rose-400/30 bg-slate-900/90 p-5 space-y-3 text-center">
            <h1 className="text-base font-bold text-rose-300">Gagal Memuat Halaman</h1>
            <p className="text-xs text-slate-300">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function RootRouter() {
  const [route, setRoute] = useState<TopRoute>(() => resolveTopRoute());

  useEffect(() => {
    const sync = () => setRoute(resolveTopRoute());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  if (route === 'admin') {
    return (
      <RouteErrorBoundary>
        <Suspense
          fallback={
            <div className="fixed inset-0 flex items-center justify-center bg-[#0B1120] text-sm text-slate-300">
              Memuat JivLaw Security Console...
            </div>
          }
        >
          <AdminSecurityDashboard />
        </Suspense>
      </RouteErrorBoundary>
    );
  }

  if (route === 'import-geonames') {
    return (
      <RouteErrorBoundary>
        <Suspense
          fallback={
            <div className="fixed inset-0 flex items-center justify-center bg-[#0B1120] text-sm text-slate-300">
              Memuat Halaman Import GeoNames Indonesia...
            </div>
          }
        >
          <GeoNamesImportPage />
        </Suspense>
      </RouteErrorBoundary>
    );
  }

  return (
    <I18nProvider>
      <App />
    </I18nProvider>
  );
}

createRoot(document.getElementById('root')!).render(<RootRouter />);
