export const metadata = { title: 'Release notes | PumpkinPal' };

export default function Updates() {
  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <h1 className="text-3xl font-bold">Release notes</h1>
      <p>Recent changes merged into PumpkinPal. The live app may update later.</p>
      <section className="space-y-2 rounded-lg bg-white p-5 shadow">
        <h2 className="text-xl font-semibold">December 30, 2026</h2>
        <p>Search results now use the same navigation approach as the rest of the app when opening a grower profile.</p>
        <a className="underline" href="https://github.com/ryanmio/PumpkinPal/pull/299">Search navigation changes</a>
      </section>
      <section className="space-y-2 rounded-lg bg-white p-5 shadow">
        <h2 className="text-xl font-semibold">December 6, 2026</h2>
        <p>Measurements displayed in inches no longer get converted a second time when calculating OTT.</p>
        <a className="underline" href="https://github.com/ryanmio/PumpkinPal/pull/290">OTT calculation changes</a>
      </section>
    </main>
  );
}
