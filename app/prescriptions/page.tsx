'use client';
import { useEffect, useState } from 'react';
import { FileText, Plus } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import ProtectedRoute from '@/components/ui/ProtectedRoute';
import PrescriptionUploader from '@/components/ui/PrescriptionUploader';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { ToastContainer, showToast } from '@/components/ui/Toast';
import api from '@/lib/axios';
import { formatDate, cn } from '@/lib/utils';
import { MOCK_PRESCRIPTIONS } from '@/lib/mockData';
import type { ApiResponse } from '@/types/api';

interface Prescription {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  fileUrl: string;
  notes?: string;
  createdAt: string;
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-tertiary-fixed/50 text-tertiary',
  REJECTED: 'bg-error-container text-error',
};

export default function PrescriptionsPage() {
  return (
    <ProtectedRoute>
      <PrescriptionsContent />
    </ProtectedRoute>
  );
}

function PrescriptionsContent() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  const fetchPrescriptions = () => {
    setLoading(true);
    api.get<ApiResponse<Prescription[]>>('/api/v1/prescriptions')
      .then(({ data }) => setPrescriptions(data.data))
      .catch(() => {
        // Fallback to mock data — replace with real API when backend is running
        // Source: stitch/stitch/verification_status_tracking/code.html
        setPrescriptions(MOCK_PRESCRIPTIONS as Prescription[]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPrescriptions(); }, []);

  const handleUploaded = () => {
    showToast('Prescription uploaded successfully', 'success');
    setShowUpload(false);
    fetchPrescriptions();
  };

  return (
    <>
      <Navbar />
      <div className="pt-20 min-h-screen bg-surface">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center justify-between mb-8">
            <h1 className="font-headline text-4xl text-primary">My Prescriptions</h1>
            <button onClick={() => setShowUpload(!showUpload)} className="btn-primary">
              <Plus size={18} /> Upload New
            </button>
          </div>

          {showUpload && (
            <div className="card p-6 mb-8">
              <h2 className="font-headline text-xl text-primary mb-4">Upload Prescription</h2>
              <PrescriptionUploader onUploaded={handleUploaded} />
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-24"><LoadingSpinner size="lg" /></div>
          ) : prescriptions.length === 0 ? (
            <div className="text-center py-24 space-y-4">
              <FileText size={64} className="mx-auto text-outline-variant" />
              <h3 className="font-headline text-2xl text-primary">No prescriptions yet</h3>
              <p className="text-on-surface-variant text-sm">Upload your first prescription to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="card p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center">
                      <FileText size={24} className="text-primary" />
                    </div>
                    <span className={cn('badge', STATUS_STYLES[rx.status])}>{rx.status}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-on-surface">Prescription #{rx.id.slice(0, 8)}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">Uploaded {formatDate(rx.createdAt)}</p>
                    {rx.notes && <p className="text-xs text-on-surface-variant mt-1 italic">{rx.notes}</p>}
                  </div>
                  {rx.fileUrl && (
                    <a href={rx.fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
                      <FileText size={12} /> View File
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
      <ToastContainer />
    </>
  );
}
