const rank = value => value == null || value === '' ? '—' : `#${value}`;

export default function PumpkinRankingsCard({ data }) {
  const rows = [
    ['Global', data.yearGlobalRank, data.lifetimeGlobalRank],
    [data.country || 'Country', data.yearlyCountryRank, data.lifetimeCountryRank],
    [data.state || 'State', data.yearlyStateRank, data.lifetimeStateRank],
  ];
  return (
    <div className="bg-white shadow rounded-lg p-4 mb-4">
      <table className="mx-auto w-full max-w-lg text-center">
        <caption className="text-lg font-bold mb-2">Ranking Matrix</caption>
        <thead><tr>
          <th scope="col">Region</th>
          <th scope="col">{data.year || 'Year'}</th>
          <th scope="col">All Time</th>
        </tr></thead>
        <tbody>
          {rows.map(([region, annual, lifetime], index) => (
            <tr key={index}>
              <th scope="row">{region}</th>
              <td>{rank(annual)}</td>
              <td>{rank(lifetime)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-center text-sm mt-2">— No ranking reported</p>
    </div>
  );
}
