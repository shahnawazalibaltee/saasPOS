import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    Plus,
    Filter,
    Download,
    Package,
    AlertCircle,
    Edit,
    Trash2,
    MoreVertical
} from 'lucide-react';
import { authFetch } from '../../utils/api';

const ProductsPage = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = React.useState('');
    const [products, setProducts] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [pagination, setPagination] = React.useState({ current_page: 1, last_page: 1, total: 0 });

    const fetchProducts = async (page = 1, search = '') => {
        setLoading(true);
        try {
            const response = await authFetch(`/api/admin/products?page=${page}&search=${search}`);
            if (response.ok) {
                const data = await response.json();
                setProducts(data.data);
                setPagination({
                    current_page: data.current_page,
                    last_page: data.last_page,
                    total: data.total
                });
            }
        } catch (err) {
            console.error('Failed to fetch products:', err);
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        fetchProducts();
    }, []);

    const handleSearch = (e) => {
        const val = e.target.value;
        setSearchTerm(val);
        // Debounce search in a real app, but simple for now
        fetchProducts(1, val);
    };

    const getStockColor = (stock, alert_qty) => {
        if (stock <= 0) return 'text-pos-danger bg-pos-danger/10';
        if (stock <= alert_qty) return 'text-pos-warning bg-pos-warning/10';
        return 'text-pos-success bg-pos-success/10';
    };

    return (
        <div className="space-y-6">
            {/* Search and Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-pos-secondary" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name, SKU, or barcode..."
                        className="w-full pl-10 pr-4 py-2 bg-pos-terminal/50 border border-pos-secondary/20 rounded-lg text-pos-light focus:outline-none focus:border-pos-primary transition-colors"
                        value={searchTerm}
                        onChange={handleSearch}
                    />
                </div>

                <div className="flex items-center gap-3">
                    <button className="flex items-center space-x-2 px-4 py-2 bg-pos-terminal border border-pos-secondary/20 rounded-lg text-pos-secondary hover:text-pos-light transition-colors">
                        <Filter size={18} />
                        <span>Filters</span>
                    </button>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-pos-terminal border border-pos-secondary/20 rounded-lg text-pos-secondary hover:text-pos-light transition-colors">
                        <Download size={18} />
                        <span>Export</span>
                    </button>
                    <button
                        onClick={() => navigate('/super-admin/products/new')}
                        className="flex items-center space-x-2 px-4 py-2 bg-pos-primary text-white rounded-lg hover:bg-pos-primary/90 shadow-lg shadow-pos-primary/20 transition-all font-bold"
                    >
                        <Plus size={18} />
                        <span>Add Product</span>
                    </button>
                </div>
            </div>

            {/* Products Table */}
            <div className="bg-pos-terminal/40 rounded-xl border border-pos-secondary/10 overflow-hidden shadow-xl">
                <table className="w-full text-left">
                    <thead className="bg-pos-terminal/60 text-pos-secondary text-xs uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4 font-medium">Product</th>
                            <th className="px-6 py-4 font-medium">SKU & Barcode</th>
                            <th className="px-6 py-4 font-medium">Category</th>
                            <th className="px-6 py-4 font-medium text-center">Price</th>
                            <th className="px-6 py-4 font-medium text-center">Stock</th>
                            <th className="px-6 py-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-pos-secondary/10">
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-12 text-center text-pos-secondary italic text-sm">
                                    Loading products...
                                </td>
                            </tr>
                        ) : products.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-12 text-center text-pos-secondary italic text-sm">
                                    No products found.
                                </td>
                            </tr>
                        ) : products.map((product) => (
                            <tr key={product.id} className="hover:bg-pos-secondary/5 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 rounded-lg bg-pos-secondary/10 flex items-center justify-center overflow-hidden border border-pos-secondary/10">
                                            {product.image ? (
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <Package size={24} className="text-pos-secondary" />
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-semibold text-pos-light group-hover:text-pos-primary transition-colors">
                                                {product.name}
                                            </h4>
                                            <p className="text-[10px] text-pos-secondary mt-0.5 uppercase tracking-tighter">
                                                Status: {product.status ? 'Active' : 'Inactive'}
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="space-y-1">
                                        <p className="text-xs font-mono text-pos-light">{product.sku}</p>
                                        <p className="text-[10px] text-pos-secondary font-mono">{product.barcode}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="px-2 py-1 bg-pos-dark border border-pos-secondary/10 rounded text-[10px] uppercase font-bold text-pos-secondary">
                                        {product.category?.name || 'Uncategorized'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <p className="text-sm font-bold text-pos-light">${Number(product.price).toFixed(2)}</p>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div className={`inline-flex flex-col items-center px-3 py-1 rounded-lg ${getStockColor(product.stock, product.alert_quantity)}`}>
                                        <span className="text-sm font-black">{product.stock}</span>
                                        <span className="text-[8px] font-bold uppercase">Qty</span>
                                    </div>
                                    {product.stock <= product.alert_quantity && (
                                        <div className="mt-1 flex items-center justify-center text-[10px] text-pos-danger font-bold">
                                            <AlertCircle size={10} className="mr-1" />
                                            Low Stock
                                        </div>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end space-x-2">
                                        <button className="p-2 text-pos-secondary hover:text-pos-primary hover:bg-pos-primary/10 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                                            <Edit size={16} />
                                        </button>
                                        <button className="p-2 text-pos-secondary hover:text-pos-danger hover:bg-pos-danger/10 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                                            <Trash2 size={16} />
                                        </button>
                                        <button className="p-2 text-pos-secondary hover:text-pos-light hover:bg-pos-secondary/20 rounded-lg transition-all">
                                            <MoreVertical size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Pagination */}
                <div className="p-4 border-t border-pos-secondary/10 bg-pos-terminal/20 flex items-center justify-between">
                    <p className="text-xs text-pos-secondary italic font-mono">
                        Showing {products.length} of {pagination.total} products registered
                    </p>
                    <div className="flex items-center space-x-2">
                        <button
                            disabled={pagination.current_page === 1}
                            onClick={() => fetchProducts(pagination.current_page - 1, searchTerm)}
                            className="px-3 py-1 bg-pos-dark border border-pos-secondary/20 text-xs rounded hover:border-pos-primary transition-colors disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <div className="flex space-x-1">
                            {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                                const pageNum = i + 1;
                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => fetchProducts(pageNum, searchTerm)}
                                        className={`w-6 h-6 flex items-center justify-center text-[10px] rounded border transition-colors ${pagination.current_page === pageNum ? 'bg-pos-primary border-pos-primary text-white' : 'bg-pos-dark border-pos-secondary/20 text-pos-secondary hover:border-pos-primary'
                                            }`}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}
                        </div>
                        <button
                            disabled={pagination.current_page === pagination.last_page}
                            onClick={() => fetchProducts(pagination.current_page + 1, searchTerm)}
                            className="px-3 py-1 bg-pos-dark border border-pos-secondary/20 text-xs rounded hover:border-pos-primary transition-colors disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductsPage;
