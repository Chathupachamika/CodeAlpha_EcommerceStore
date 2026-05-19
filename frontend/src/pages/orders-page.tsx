import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Clock, Truck, CheckCircle2, XCircle, ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Product {
  _id: string;
  name: string;
  image_url: string;
  price: number;
}

interface OrderItem {
  _id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: Product;
}

interface Order {
  _id: string;
  user_id: string;
  total_amount: number;
  status: string;
  payment_status: string;
  shipping_address: any;
  items: OrderItem[];
  created_at: string;
}

interface OrderWithItems extends Order {
  items: OrderItem[];
}

const STATUS_CONFIG = {
  pending: { icon: Clock, color: 'text-amber-600 bg-amber-50 border-amber-200', label: 'Pending' },
  processing: { icon: Package, color: 'text-blue-600 bg-blue-50 border-blue-200', label: 'Processing' },
  shipped: { icon: Truck, color: 'text-cyan-600 bg-cyan-50 border-cyan-200', label: 'Shipped' },
  delivered: { icon: CheckCircle2, color: 'text-green-600 bg-green-50 border-green-200', label: 'Delivered' },
  cancelled: { icon: XCircle, color: 'text-red-600 bg-red-50 border-red-200', label: 'Cancelled' },
};

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate('/login', { state: { from: '/orders' } });
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    async function load() {
      try {
        const response = await fetch('http://localhost:5000/api/orders', {
          headers: { 'Authorization': `Bearer ${user.token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch orders');
        const ordersData = await response.json();

        setOrders(ordersData || []);
      } catch (error) {
        console.error('Error loading orders:', error);
      }
      setLoading(false);
    }
    load();
  }, [user]);

  if (authLoading || loading) {
    return (
      <main className="pt-24 pb-16 min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 animate-pulse space-y-3">
              <div className="flex justify-between">
                <div className="h-4 bg-gray-200 rounded w-1/4" />
                <div className="h-6 bg-gray-200 rounded w-20" />
              </div>
              <div className="h-3 bg-gray-200 rounded w-1/3" />
            </div>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="pt-24 pb-16 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag size={40} className="text-blue-300" />
            </div>
            <h2 className="text-xl font-bold text-gray-700 mb-2">No orders yet</h2>
            <p className="text-gray-400 mb-6">Start shopping to see your orders here.</p>
            <Link to="/products" className="inline-block px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => {
              const cfg = STATUS_CONFIG[order.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
              const StatusIcon = cfg.icon;
              const isExpanded = expanded === order.id;

              return (
                <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div
                    className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => setExpanded(isExpanded ? null : order.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="hidden sm:flex w-10 h-10 bg-gray-50 rounded-xl items-center justify-center">
                        <Package size={18} className="text-gray-400" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(order.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                          {' · '}{order.items.length} item{order.items.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${cfg.color}`}>
                        <StatusIcon size={12} /> {cfg.label}
                      </span>
                      <span className="font-bold text-gray-900">${order.total_amount.toFixed(2)}</span>
                      {isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-gray-100 p-5 space-y-4">
                      <div className="flex flex-wrap gap-3 mb-2">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${cfg.color}`}>
                          <StatusIcon size={12} /> {cfg.label}
                        </span>
                        <span className={`inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full ${order.payment_status === 'paid' ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-gray-50 text-gray-500 border border-gray-200'}`}>
                          {order.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                        </span>
                      </div>

                      {order.items.map(item => (
                        <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                          {item.product && (
                            <img src={item.product.image_url} alt="" className="w-14 h-14 object-cover rounded-lg shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-800 truncate">{item.product?.name || 'Product'}</p>
                            <p className="text-xs text-gray-500 mt-0.5">Qty: {item.quantity} × ${item.unit_price.toFixed(2)}</p>
                          </div>
                          <p className="font-bold text-gray-900 text-sm shrink-0">${item.total_price.toFixed(2)}</p>
                        </div>
                      ))}

                      {order.shipping_address && typeof order.shipping_address === 'object' && !Array.isArray(order.shipping_address) && (
                        <div className="text-xs text-gray-500 bg-gray-50 rounded-xl p-4">
                          <p className="font-semibold text-gray-700 mb-1">Shipping to:</p>
                          <p>{(order.shipping_address as Record<string, string>).name}</p>
                          <p>{(order.shipping_address as Record<string, string>).address}, {(order.shipping_address as Record<string, string>).city}, {(order.shipping_address as Record<string, string>).state} {(order.shipping_address as Record<string, string>).zip}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
