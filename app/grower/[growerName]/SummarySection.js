const entries = [
  ['Total Entries', 'NumberOfEntries', 'Number of recorded weigh-off entries.'],
  ['Global Ranking', 'globalRanking', 'Position among growers worldwide.'],
  ['Country Ranking', 'countryRanking', 'Position among growers in the same country.'],
  ['State Ranking', 'stateRanking', 'Position among growers in the same state.'],
  ['Max Pumpkin Weight', 'LifetimeMaxWeight', 'Heaviest recorded pumpkin, in pounds.'],
  ['Best Rank', 'bestRank', 'Highest finish recorded at a weigh-off.'],
];

const SummarySection = ({ data }) => (
  <div className="bg-white shadow rounded-lg p-4 md:col-span-2">
    <h2 className="text-xl font-bold mb-2">Lifetime Stats</h2>
    <dl>
      {entries.map(([label, key, description]) => (
        <div key={key} className="flex flex-wrap gap-x-2">
          <dt title={description}>{label}:</dt>
          <dd>{data[key] == null || data[key] === '' ? 'Not reported' : data[key]}</dd>
        </div>
      ))}
    </dl>
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer font-semibold">What do these stats mean?</summary>
      {entries.map(([label, key, description]) => (
        <p key={key}><b>{label}:</b> {description}</p>
      ))}
    </details>
  </div>
);

export default SummarySection;
