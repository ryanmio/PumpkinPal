// app/image/[imageId]/page.js
'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { db } from '../../../firebase';
import Spinner from '../../../components/ui/Spinner';
import { doc, getDoc } from 'firebase/firestore';

// this component wasnt used in the original CRA app, instead it redirected to a cloud html page with the meta tags i.e. https://api.pumpkinpal.app/renderSharedImage/2Jbma4UETB7xd6HSqdnA

const ImageDisplay = () => {
  const { imageId } = useParams();
  const [imageData, setImageData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchImageDetails = async () => {
      try {
        const sharedImageRef = doc(db, 'SharedImages', imageId);
        const sharedImageDoc = await getDoc(sharedImageRef);

        if (sharedImageDoc.exists()) {
          setImageData(sharedImageDoc.data());
        } else {
          console.error('Image not found');
        }
      } catch (error) {
        console.error('Error fetching image:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchImageDetails();
  }, [imageId]);

  if (isLoading) {
    return <Spinner />;
  }

  if (!imageData) {
    return <div>Image not found</div>;
  }

  return (
    <div>
      <img src={imageData.image} alt="Shared" />
    </div>
  );
};

export default ImageDisplay;

