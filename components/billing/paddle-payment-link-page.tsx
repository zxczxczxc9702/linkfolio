export function PaddlePaymentLinkPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-8">
      <div className="w-full max-w-2xl rounded-[2rem] border border-white/60 bg-white/90 p-10 shadow-soft backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Paddle payment link</p>
        <h1 className="mt-4 font-display text-4xl text-slate-950">Linkfolio billing handoff</h1>
        <p className="mt-4 text-base leading-8 text-slate-600">
          Set this page as your default payment link in Paddle. Linkfolio uses Paddle-hosted checkout and the Paddle
          customer portal for recurring billing management.
        </p>
        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
          Recommended default payment link:
          <div className="mt-3 rounded-2xl bg-white px-4 py-3 font-mono text-xs text-slate-900">/pay</div>
        </div>
      </div>
    </main>
  );
}
