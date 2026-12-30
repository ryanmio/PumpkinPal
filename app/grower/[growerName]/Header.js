// app/grower/[growerName]/Header.js
const Header = ({ data }) => {
  const rank = String(data.globalRanking ?? '').replace(/^Global: /, '');

  return (
    <div className="bg-white shadow rounded-lg p-4">
      <h1 className="text-2xl font-bold mb-2">{[data.firstName, data.lastName].filter(Boolean).join(' ') || 'Grower'}</h1>
      <h2 className="text-xl font-medium">Global Rank: {rank || 'Not ranked'}</h2>
    </div>
  );
};

export default Header;
