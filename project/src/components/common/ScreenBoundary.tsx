import { Component, type ReactNode } from 'react';

export default class ScreenBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (this.state.failed) return <main className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
      <div role="alert" className="max-w-md rounded-2xl border bg-white p-6 shadow-sm space-y-4">
        <h1 className="text-xl font-bold text-slate-900">No se pudo abrir esta pantalla</h1>
        <p className="text-slate-600">Comprueba tu conexión y vuelve a intentarlo. Si acabas de guardar un reporte, revisa su estado antes de enviarlo otra vez.</p>
        <button className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white" onClick={() => window.location.reload()}>Recargar pantalla</button>
      </div>
    </main>;
    return this.props.children;
  }
}
