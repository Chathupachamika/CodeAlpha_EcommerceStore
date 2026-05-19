import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, MapPin, User, Mail, Phone, CheckCircle2, ArrowLeft, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

interface ShippingForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<'shipping' | 'payment' | 'success'>('shipping');
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState('');

  const [form, setForm] = useState<ShippingForm>({
    firstName: '', lastName: '', email: user?.email || '',
    phone: '', address: '', city: '', state: '', zip: '', country: 'United States',
  });

  const shipping = subtotal >= 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  function updateForm(field: keyof ShippingForm, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function handlePlaceOrder() {
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    setLoading(true);
    try {
      const shippingAddress = {
        name: `${form.firstName} ${form.lastName}`,
        address: form.address,
        city: form.city,
        state: form.state,
        zip: form.zip,
        country: form.country,
        phone: form.phone,
        email: form.email,
      };

      const orderData = {
        user_id: user.id,
        total_amount: total,
        status: 'processing',
        payment_status: 'paid',
        shipping_address: shippingAddress,
        items: items.map(item => ({
          product_id: item.product._id || item.product.id,
          quantity: item.quantity,
          unit_price: item.product.price,
          total_price: item.product.price * item.quantity,
        })),
      };

      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) throw new Error('Failed to create order');
      const order = await response.json();

      setOrderId(order._id || order.id);
      clearCart();
      setStep('success');
    } catch (error) {
      console.error('Order error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0 && step !== 'success') {
    return (
      <main className="pt-32 text-center min-h-screen bg-gray-50">
        <div className="max-w-md mx-auto px-4">
          <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
          <Link to="/products" className="inline-block mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors">
            Browse Products
          </Link>
        </div>
      </main>
    );
  }

  if (step === 'success') {
    return (
      <main className="pt-24 pb-16 min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-md w-full">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} className="text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Placed!</h1>
          <p className="text-gray-500 mb-2">Thank you for your purchase. Your order is being processed.</p>
          <p className="text-xs text-gray-400 mb-8 font-mono bg-gray-50 px-4 py-2 rounded-lg">Order #{orderId.slice(0, 8).toUpperCase()}</p>
          <div className="flex flex-col gap-3">
            <Link to="/orders" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors">
              View My Orders
            </Link>
            <Link to="/" className="px-6 py-3 text-blue-600 font-medium hover:text-blue-700 transition-colors">
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-24 pb-16 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Steps */}
        <div className="flex items-center gap-2 mb-8">
          {['shipping', 'payment'].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step === s || (s === 'shipping' && step === 'payment') ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                {i + 1}
              </div>
              <span className={`text-sm font-medium capitalize ${step === s ? 'text-blue-600' : 'text-gray-500'}`}>{s}</span>
              {i === 0 && <div className="w-8 h-0.5 bg-gray-200" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            {step === 'shipping' && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 mb-6">
                  <MapPin size={20} className="text-blue-600" />
                  <h2 className="text-lg font-bold text-gray-900">Shipping Information</h2>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'First Name', field: 'firstName' as const, icon: User, cols: 1 },
                    { label: 'Last Name', field: 'lastName' as const, icon: User, cols: 1 },
                    { label: 'Email', field: 'email' as const, icon: Mail, cols: 2 },
                    { label: 'Phone', field: 'phone' as const, icon: Phone, cols: 2 },
                    { label: 'Address', field: 'address' as const, icon: MapPin, cols: 2 },
                    { label: 'City', field: 'city' as const, icon: null, cols: 1 },
                    { label: 'State', field: 'state' as const, icon: null, cols: 1 },
                    { label: 'ZIP Code', field: 'zip' as const, icon: null, cols: 1 },
                    { label: 'Country', field: 'country' as const, icon: null, cols: 1 },
                  ].map(({ label, field, cols }) => (
                    <div key={field} className={cols === 2 ? 'col-span-2' : ''}>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                      <input
                        type="text"
                        value={form[field]}
                        onChange={e => updateForm(field, e.target.value)}
                        required
                        placeholder={label}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                      />
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setStep('payment')}
                  disabled={!form.firstName || !form.lastName || !form.email || !form.address || !form.city}
                  className="mt-6 w-full py-3.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Continue to Payment
                </button>
              </div>
            )}

            {step === 'payment' && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 mb-6">
                  <CreditCard size={20} className="text-blue-600" />
                  <h2 className="text-lg font-bold text-gray-900">Payment</h2>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-sm text-blue-700">
                  This is a demo checkout. No real payment will be processed.
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Card Number</label>
                    <input type="text" defaultValue="4242 4242 4242 4242" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Expiry</label>
                      <input type="text" defaultValue="12/28" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">CVV</label>
                      <input type="text" defaultValue="123" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep('shipping')} className="flex items-center gap-1.5 px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="flex-1 py-3.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Processing...
                      </span>
                    ) : `Place Order — $${total.toFixed(2)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h2 className="text-base font-bold text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4">
                {items.map(item => (
                  <div key={item.product.id} className="flex gap-3 items-center">
                    <div className="relative shrink-0">
                      <img src={item.product.image_url} alt="" className="w-12 h-12 object-cover rounded-lg" />
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-700 truncate">{item.product.name}</p>
                    </div>
                    <p className="text-sm font-bold text-gray-900 shrink-0">${(item.product.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <hr className="border-gray-100 mb-3" />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-gray-500"><span>Shipping</span><span className={shipping === 0 ? 'text-green-600' : ''}>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span></div>
                <div className="flex justify-between text-gray-500"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
                <hr className="border-gray-100" />
                <div className="flex justify-between font-bold text-gray-900 text-base"><span>Total</span><span>${total.toFixed(2)}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
