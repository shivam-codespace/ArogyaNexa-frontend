'use client';
import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, FileText, Eye } from 'lucide-react';
import ProtectedRoute from '@/components/ui/ProtectedRoute';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { ToastContainer, showToast } from '@/components/ui/Toast';
import api from '@/lib/axios';
import { formatDate, cn } from '@/lib/utils';
import { MOCK_PRESCRIPTIONS } from '@/lib/mockData';
import PharmacistSidebar from '@/components/layout/PharmacistSidebar';
import type { ApiResponse } from '@/types/api';

interface Prescription {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  fileUrl: string;
  notes?: string;
  createdAt: string;
}

export default function PharmacistPrescriptionsPage() {
  return (
    <ProtectedRoute requiredRole={['PHARMACIST', 'ADMIN', 'SUPER_ADMIN']}>
      <PharmacistDashboard />
    </ProtectedRoute>
  );
}

function PharmacistDashboard() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');

  const fetchPrescriptions = (status: string) => {
    setLoading(true);
    api.get<ApiResponse<Prescription[]>>(`/api/v1/prescriptions?status=${status}`)
      .then(({ data }) => setPrescriptions(data.data))
      .catch(() => {
        setPrescriptions(MOCK_PRESCRIPTIONS.filter(p => p.status === status) as Prescription[]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPrescriptions(activeTab); }, [activeTab]);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    setProcessing(id);
    try {
      await api.put(`/api/v1/prescriptions/${id}/${action}`);
      showToast(`Prescription ${action}d successfully`, 'success');
      fetchPrescriptions(activeTab);
    } catch {
      showToast(`Failed to ${action} prescription`, 'error');
    } finally {
      setProcessing(null);
    }
  };

  const stats = [
    { label: 'Pending Review', value: MOCK_PRESCRIPTIONS.filter(p => p.status === 'PENDING').length, icon: 'pending_actions', color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Approved Today', value: MOCK_PRESCRIPTIONS.filter(p => p.status === 'APPROVED').length, icon: 'check_circle', color: 'text-tertiary', bg: 'bg-tertiary-fixed/30' },
    { label: 'Rejected', value: MOCK_PRESCRIPTIONS.filter(p => p.status === 'REJECTED').length, icon: 'cancel', color: 'text-error', bg: 'bg-error-container/30' },
    { label: 'Total Processed', value: MOCK_PRESCRIPTIONS.length, icon: 'assignment_turned_in', color: 'text-primary', bg: 'bg-primary-fixed/30' },
  ];

  return (
    <div className="bg-surface min-h-screen flex">
      <PharmacistSidebar />
      <div className="ml-64 flex-1 min-h-screen">
        <header className="sticky top-0 z-30 flex items-center justify-between px-8 h-16 bg-white/80 backdrop-blur-md shadow-sm shadow-primary/5">
          <div>
            <h1 className="font-headline text-2xl text-primary">Prescription Review</h1>
            <p className="text-xs text-on-surface-variant">Clinical dispensing queue</p>
          </div>
          <button className="p-2 text-on-surface-variant hover:text-primary transition-colors">
            <span className="material-symbols-outlined">notifications</span>
          </button>
        </header>

        <div className="p-8 max-w-7xl mx-auto space-y-8">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="card p-5 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center flex-shrink-0`}>
                  <span className={`material-symbols-outlined ${s.color}`}>{s.icon}</span>
                </div>
                <div>
                  <p className="section-label text-[10px]">{s.label}</p>
                  <p className="font-headline text-2xl text-on-surface">{s.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-surface-container-low p-1 rounded-xl w-fit">
            {(['PENDING', 'APPROVED', 'REJECTED'] as const).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={cn('px-5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wide transition-all',
                  activeTab === tab ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant hover:text-primary')}>
                {tab}
              </button>
            ))}
          </div>

          {/* Cards */}
          {loading ? (
            <div className="flex justify-center py-24"><LoadingSpinner size="lg" /></div>
          ) : prescriptions.length === 0 ? (
            <div className="text-center py-24 space-y-4">
              <CheckCircle size={64} className="mx-auto text-tertiary" />
              <h3 className="font-headline text-2xl text-primary">All clear!</h3>
              <p className="text-on-surface-variant text-sm">No {activeTab.toLowerCase()} prescriptions.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="card p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
                      <FileText size={24} className="text-amber-600" />
                    </div>
                    <span className={cn('badge text-xs', {
                      'bg-amber-100 text-amber-800': rx.status === 'PENDING',
                      'bg-tertiary-fixed/50 text-tertiary': rx.status === 'APPROVED',
                      'bg-error-container text-error': rx.status === 'REJECTED',
                    })}>{rx.status}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-on-surface">Rx #{rx.id}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">Submitted {formatDate(rx.createdAt)}</p>
                    {rx.notes && <p className="text-xs text-on-surface-variant mt-1 italic">{rx.notes}</p>}
                  </div>
                  {rx.fileUrl && (
                    <a href={rx.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-primary hover:underline">
                      <Eye size={12} /> View Prescription
                    </a>
                  )}
                  {rx.status === 'PENDING' && (
                    <div className="flex gap-2 pt-2 border-t border-surface-container-high">
                      <button onClick={() => handleAction(rx.id, 'approve')} disabled={processing === rx.id}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium bg-tertiary-fixed/30 text-tertiary hover:bg-tertiary-fixed/50 transition-colors">
                        {processing === rx.id
                          ? <span className="w-4 h-4 border-2 border-tertiary border-t-transparent rounded-full animate-spin" />
                          : <CheckCircle size={14} />}
                        Approve
                      </button>
                      <button onClick={() => handleAction(rx.id, 'reject')} disabled={processing === rx.id}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium bg-error-container/30 text-error hover:bg-error-container/50 transition-colors">
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <ToastContainer />
    </div>
  );
}
