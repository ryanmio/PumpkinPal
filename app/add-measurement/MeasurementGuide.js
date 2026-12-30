'use client';

import Image from 'next/image';
import { useEffect, useId, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';

export default function MeasurementGuide({ unit }) {
  const inputId = useId();
  const [photo, setPhoto] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo);
  }, [photo]);

  function preview(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Choose a photo to use as a reference.');
      return;
    }
    setPhoto(URL.createObjectURL(file));
  }

  return (
    <div className="my-3 space-y-2 text-sm">
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
        <Dialog>
          <DialogTrigger type="button" className="font-semibold underline">How to measure OTT</DialogTrigger>
          <DialogContent className="max-h-[85vh] overflow-auto bg-white text-left">
            <DialogHeader>
              <DialogTitle>Over the top (OTT)</DialogTitle>
              <DialogDescription>
                Use a flexible tape. Enter all three measurements in {unit === 'in' ? 'inches' : 'centimeters'}.
              </DialogDescription>
            </DialogHeader>
            <ol className="list-decimal space-y-3 pl-5">
              <li><b>End to end:</b> From the ground at the stem end, pass the tape over the highest point to the ground at the blossom end.</li>
              <li><b>Side to side:</b> Turn 90° and measure from ground to ground over the highest point again.</li>
              <li><b>Circumference:</b> Wrap the tape horizontally around the widest part, keeping it level.</li>
            </ol>
            <p>OTT is the sum of the three readings. For consistent comparisons, measure at the same time each day.</p>
          </DialogContent>
        </Dialog>
        <label className="cursor-pointer underline focus-within:ring-2" htmlFor={inputId}>
          {photo ? 'Replace photo' : 'Use a reference photo'}
          <input type="file" className="sr-only" id={inputId} accept="image/*" capture="environment" onChange={preview} />
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      {photo && (
        <figure className="rounded border p-2">
          <Image src={photo} unoptimized width={400} height={240}
            className="mx-auto h-auto max-h-56 w-full object-contain" alt="Reference for entering tape readings"
            onError={() => { setError('This photo could not be displayed. Try another image.'); setPhoto(''); }} />
          <figcaption>For reference only. Enter the readings below. This photo is not uploaded or saved.</figcaption>
          <button type="button" className="mt-2 underline" onClick={() => { setPhoto(''); setError(''); }}>Remove photo</button>
        </figure>
      )}
    </div>
  );
}
