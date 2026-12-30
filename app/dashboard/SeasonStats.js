export function Lineage({ pumpkin }) {
  const label = lineageLabel(pumpkin);
  return label ? <p className="break-words text-sm text-gray-700">{label}</p> : null;
}

function lineageLabel(pumpkin) {
  const seed = pumpkin.maternalLineage?.trim();
  const cross = pumpkin.paternalLineage?.trim();
  if (!seed && !cross) return null;
  if (!cross) return `Seed: ${seed}`;
  if (!seed) return `Cross: ${cross}`;
  const self = cross.toLowerCase() === 'self' || seed.toLowerCase() === cross.toLowerCase();
  return `${seed} × ${self ? 'Self' : cross}`;
}

export default function SeasonStats({ pumpkins }) {
  const weights = pumpkins
    .map(pumpkin => pumpkin.latestMeasurement?.estimatedWeight)
    .filter(value => value != null && value !== '' && Number.isFinite(Number(value)))
    .map(Number);
  const totals = [
    ['Pumpkins', pumpkins.length],
    ['Pollinated', pumpkins.filter(pumpkin => pumpkin.pollinated).length],
    ['Heaviest estimate', weights.length ? `${Math.round(Math.max(...weights))} lbs` : '—'],
  ];

  return (
    <dl aria-label="Selected season statistics" className="grid grid-cols-3 gap-2 mt-4 rounded-lg bg-white p-4 text-center">
      {totals.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-gray-600">{label}</dt>
          <dd className="text-xl font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
