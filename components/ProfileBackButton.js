'use client';

import { useRouter } from 'next/navigation';

export default function ProfileBackButton() {
  const router = useRouter();
  return (
    <button type="button" onClick={() => router.back()} className="self-start py-2 text-gray-700 hover:text-gray-900 hover:underline">
      <span aria-hidden="true">← </span>Back
    </button>
  );
}
