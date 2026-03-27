'use client';
import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import ProtectedRoute from '@/components/ui/ProtectedRoute';
import Pagination from '@/components/ui/Pagination';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { ToastContainer, showToast } from '@/components/ui/Toast';
import { productsApi } from '@/lib/api/products';
import { MOCK_PRODUCTS } from '@/lib/mockData';
import { formatCurrency } from '@/lib/utils';
import type { ProductResponse } from '@/types/product';
import type { PagedResponse } from '@/types/api';

export default function AdminProductsPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <AdminProductsContent />
    </ProtectedRoute>
  );
}

function AdminProductsContent() {
  const [data, setData] = useState<PagedResponse<ProductResponse> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<number | null>(null);

  const fetchProducts = () => {
    setLoading(true);
    const req = search
      ? productsApi.search({ keyword: search, page, size: 15 })
      : productsApi.list({ page, size: 15 });
    req
      .then(({ data: res }) => setData(res.data))
      .catch(() => {
        // Fallback to mock data — replace with real API when backend is running
        // Source: stitch/stitch/product_management_table/code.html
        const filtered = search
          ? MOCK_PRODUCTS.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
          : MOCK_PRODUCTS;
        setData({ content: filtered, page: 0, size: 15, totalElements: filtered.length, totalPages: 1, last: true });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, [page, search]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    setDeleting(id);
    try {
      await productsApi.delete(id);
      showToast(`${name} deleted`, 'success');
      fetchProducts();
    } catch {
      showToast('Failed to delete product', 'error');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <Navbar />
      <div className="pt-20 min-h-screen bg-surface">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <span className="section-label">Admin Dashboard</span>
              <h1 className="font-headline text-4xl text-primary mt-1">Product Management</h1>
            </div>
            <button className="btn-primary"><Plus size={18} /> Add Product</button>
          </div>

          {/* Search */}
          <div className="relative mb-6 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="input-field pl-10"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-24"><LoadingSpinner size="lg" /></div>
          ) : (
            <>
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-surface-container-low">
                      <tr>
                        {['Product', 'Category', 'Price', 'Stock', 'Status', 'Rx', 'Actions'].map((h) => (
                          <th key={h} className="px-4 py-3 text-left section-label text-[10px] font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-high">
                      {data?.content.map((p) => (
                        <tr key={p.id} className="hover:bg-surface-container-low/50 transition-colors">
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-on-surface line-clamp-1">{p.name}</p>
                              <p className="text-xs text-outline">{p.dosageForm}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-on-surface-variant">{p.categoryId}</td>
                          <td className="px-4 py-3 font-medium text-primary">{formatCurrency(p.finalPrice)}</td>
                          <td className="px-4 py-3">
                            <span className={`badge ${p.quantityAvailable > 10 ? 'bg-tertiary-fixed/50 text-tertiary' : p.quantityAvailable > 0 ? 'bg-amber-100 text-amber-800' : 'bg-error-container text-error'}`}>
                              {p.quantityAvailable}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`badge ${p.status === 'ACTIVE' ? 'bg-tertiary-fixed/50 text-tertiary' : 'bg-surface-container text-outline'}`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {p.prescriptionRequired ? <span className="badge bg-primary/10 text-primary">Yes</span> : <span className="text-outline text-xs">No</span>}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button className="p-1.5 text-outline hover:text-primary transition-colors rounded-lg hover:bg-surface-container-low">
                                <Edit size={15} />
                              </button>
                              <button
                                onClick={() => handleDelete(p.id, p.name)}
                                disabled={deleting === p.id}
                                className="p-1.5 text-outline hover:text-error transition-colors rounded-lg hover:bg-error-container/20"
                              >
                                {deleting === p.id ? <span className="w-3.5 h-3.5 border-2 border-error border-t-transparent rounded-full animate-spin block" /> : <Trash2 size={15} />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {data && (
                <div className="mt-4 flex items-center justify-between text-xs text-on-surface-variant">
                  <span>Showing {data.content.length} of {data.totalElements} products</span>
                  <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <Footer />
      <ToastContainer />
    </>
  );
}
