import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useState } from 'react';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [wished, setWished] = useState(false);
  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg hover:shadow-gray-200/50 transition-all duration-300">
      <Link to={`/products/${product._id}`} className="block relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={product.images?.[0] || 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=400'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-lg">
            -{discount}%
          </span>
        )}
        {product.featured && (
          <span className="absolute top-3 right-3 bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg">
            Featured
          </span>
        )}
      </Link>

      <div className="p-4">
        {product.category?.name && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 mb-1">
            {product.category.name}
          </p>
        )}
        <Link to={`/products/${product._id}`} className="block">
          <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{product.description}</p>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={12}
              className={i < Math.round(product.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}
            />
          ))}
          <span className="text-[11px] text-gray-400 ml-1">({product.numReviews || 0})</span>
        </div>

        {/* Price + Actions */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-gray-900">${product.price?.toFixed(2)}</span>
            {product.comparePrice && (
              <span className="text-xs text-gray-400 line-through">${product.comparePrice.toFixed(2)}</span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.preventDefault(); setWished(!wished); }}
              className="p-1.5 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Heart size={16} className={wished ? 'text-red-500 fill-red-500' : 'text-gray-400'} />
            </button>
            <button
              onClick={(e) => { e.preventDefault(); addItem(product); }}
              className="p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <ShoppingCart size={16} />
            </button>
          </div>
        </div>

        {/* Stock */}
        {product.stock <= 5 && product.stock > 0 && (
          <p className="text-[11px] text-amber-600 font-medium mt-2">Only {product.stock} left in stock</p>
        )}
        {product.stock === 0 && (
          <p className="text-[11px] text-red-500 font-medium mt-2">Out of stock</p>
        )}
      </div>
    </div>
  );
}
