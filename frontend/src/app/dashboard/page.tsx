'use client';

import { useAuth } from '@/context/AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { userData } = useAuth();
  const router = useRouter();

    // 🔍 Debug: log user data
  useEffect(() => {
    console.log('🔍 Decoded userData from JWT:', userData);
  }, [userData]);

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold mb-4">👋 Welcome to Aioka Dashboard</h1>
      {userData ? (
        <div className="text-lg">
          <p>
            <strong>Name:</strong> {userData.firstName} {userData.lastName}
          </p>
          <p>
            <strong>Email:</strong> {userData.email}
          </p>
          <p className="mt-2 text-sm text-gray-500">
            {userData.emailVerified
              ? '✅ Email verified'
              : '⚠️ Email not verified'}
          </p>
        </div>
      ) : (
        <p>Loading user data...</p>
      )}
    </div>
  );
}