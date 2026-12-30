// app/site-profile/[id]/page.js
'use client'
import { useParams } from 'next/navigation';
import ProfileBackButton from '../../../components/ProfileBackButton';
import ProfileSkeleton from '../../../components/ProfileSkeleton';
import useStatsDocument from '../../utilities/useStatsDocument';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, } from 'chart.js';
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Component for displaying site details
const SiteDetailsCard = ({ data, popularityData, weightData }) => {

  return (
  <div className="bg-white shadow rounded-lg p-4 mb-4">
    <h1 className="mb-3">{data.id}</h1>
    <div className="flex justify-between sm:flex-wrap">
      <div className="text-center sm:text-center mb-2 sm:mb-4 flex-1 mx-auto">
        <h2 className="text-sm sm:text-lg mb-1">Site Record (lbs)</h2>
        <p className="text-xl sm:text-2xl font-light">{data['Site Record']}</p>
      </div>
      <div className="text-center sm:text-center mb-2 sm:mb-4 flex-1 mx-auto">
        <h2 className="text-sm sm:text-lg mb-1">Total Entries</h2>
        <p className="text-xl sm:text-2xl font-light">{data['Total Entries']}</p>
      </div>
    </div>
    <Line data={popularityData} />
    <Line data={weightData} />
    <table className="mt-4 w-full table-auto">
      <thead>
        <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
          <th className="py-3 px-6 text-center">Year</th>
          <th className="py-3 px-6 text-center">Entries</th>
          <th className="py-3 px-6 text-center">1st Place (lbs)</th>
        </tr>
      </thead>
      <tbody className="text-gray-600 text-sm font-light">
        {popularityData.labels.map((year, i) => (
          <tr className="border-b border-gray-200 hover:bg-gray-100" key={year}>
            <td className="py-3 px-6 text-center">{year}</td>
            <td className="py-3 px-6 text-center">{popularityData.datasets[0].data[i] ?? '—'}</td>
            <td className="py-3 px-6 text-center">{weightData.datasets[0].data[i] ?? '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
};

export default function SiteProfile() {
  const { id } = useParams();
  const { data, loading, error } = useStatsDocument('Stats_Sites', decodeURIComponent(id));

  if (loading) return <ProfileSkeleton label="site profile" charts />;
  if (error) return <p className="p-4" role="alert">Unable to load this site. Please try again.</p>;
  if (!data) return <p className="p-4">No site found.</p>;

  const entries = data['Popularity by Year'] ?? {};
  const weights = data['Max Weight by Year'] ?? {};
  const years = [...new Set([...Object.keys(entries), ...Object.keys(weights)])].sort();
  const series = (label, values, color) => ({
    labels: years,
    datasets: [{
      label, data: years.map(year => values[year] ?? null), fill: false,
      backgroundColor: `rgb(${color})`, borderColor: `rgba(${color}, 0.2)`,
      pointRadius: 5, pointHoverRadius: 7,
    }],
  });

  return (
    <div className="container mx-auto px-4 pt-10 flex flex-col space-y-4">
      <ProfileBackButton />
      <SiteDetailsCard
        data={data}
        popularityData={series('Entries by Year', entries, '75, 192, 192')}
        weightData={series('Max Weight by Year', weights, '255, 99, 132')}
      />
    </div>
  );
}
