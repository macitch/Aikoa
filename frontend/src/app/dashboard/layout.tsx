import { ReactNode } from 'react';
import Sidebar from '@/components/Sidebar/Sidebar';
import NavBar from '@/components/NavBar/NavBar';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Sidebar />
      <div className="ml-20 flex flex-col min-h-screen">
        <NavBar />
        <main className="mt-16 p-6 flex-1">{children}</main>
      </div>
    </>
  );
}