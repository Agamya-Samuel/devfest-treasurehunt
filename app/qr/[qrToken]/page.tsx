'use client';

import { useEffect, useState } from 'react';
import { useSession, signIn } from 'next-auth/react';

interface QRData {
  qrId: string;
  descriptiveName: string;
  college: {
    id: string;
    name: string;
  };
  startAt?: string;
  endAt?: string;
  scanLimit: number;
  scanCount: number;
  coordinates?: {
    lat: number;
    lon: number;
  };
}

export default function QRPage({ params }: { params: { qrToken: string } }) {
  const { data: session, status } = useSession();
  const [qrData, setQrData] = useState<QRData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [submissionToken, setSubmissionToken] = useState<string | null>(null);

  useEffect(() => {
    const fetchQRData = async () => {
      try {
        const response = await fetch(`/api/qr/${params.qrToken}`);
        if (!response.ok) {
          throw new Error('Failed to fetch QR data');
        }
        const data = await response.json();
        setQrData(data);
      } catch (err) {
        setError('Failed to load QR code information');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchQRData();
  }, [params.qrToken]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude
        });
        setLocationError(null);
      },
      (error) => {
        setLocationError('Unable to retrieve your location. Please enable location services.');
        console.error('Geolocation error:', error);
      }
    );
  };

  const verifyLocation = async () => {
    if (!location) {
      setLocationError('Please allow location access first');
      return;
    }

    try {
      const response = await fetch(`/api/qr/${params.qrToken}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude: location.lat,
          longitude: location.lon
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Verification failed');
      }

      setSubmissionToken(data.submissionToken);
      // Save to localStorage for autosave functionality
      localStorage.setItem(`submission_${data.submissionToken}`, JSON.stringify({
        ...data,
        timestamp: Date.now()
      }));
    } catch (err) {
      setError((err as Error).message || 'Verification failed');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading QR code information...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-500">{error}</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold mb-4">Sign In Required</h1>
        <p className="mb-6 text-center">
          Please sign in to participate in the treasure hunt.
        </p>
        <button
          onClick={() => signIn()}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Sign In
        </button>
      </div>
    );
  }

  if (submissionToken) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold mb-4">Submit Your Answer</h1>
        <p className="mb-6 text-center">
          You&apos;ve successfully verified your location. Now submit your answer and selfie.
        </p>
        {/* In a real implementation, this would be a form for submission */}
        <div className="bg-gray-100 p-4 rounded">
          <p>Submission form would go here</p>
          <p>Token: {submissionToken}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <h1 className="text-2xl font-bold mb-4">Treasure Hunt QR Code</h1>
      
      {qrData && (
        <div className="bg-white shadow-md rounded p-6 mb-6 w-full max-w-md">
          <h2 className="text-xl font-semibold mb-2">{qrData.descriptiveName}</h2>
          <p className="mb-2">College: {qrData.college.name}</p>
          <p className="mb-2">Scan Limit: {qrData.scanLimit}</p>
          <p className="mb-2">Scans So Far: {qrData.scanCount}</p>
          
          {qrData.startAt && (
            <p className="mb-2">Starts: {new Date(qrData.startAt).toLocaleString()}</p>
          )}
          
          {qrData.endAt && (
            <p className="mb-2">Ends: {new Date(qrData.endAt).toLocaleString()}</p>
          )}
        </div>
      )}
      
      {!location && !locationError && (
        <button
          onClick={requestLocation}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 mb-4"
        >
          Allow Location Access
        </button>
      )}
      
      {locationError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {locationError}
        </div>
      )}
      
      {location && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          <p>Location acquired: {location.lat.toFixed(6)}, {location.lon.toFixed(6)}</p>
        </div>
      )}
      
      {location && (
        <button
          onClick={verifyLocation}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Verify Location & Proceed
        </button>
      )}
    </div>
  );
}