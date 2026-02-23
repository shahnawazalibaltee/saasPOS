import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    Plus,
    Trash2,
    Upload,
    Image as ImageIcon,
    Layers,
    DollarSign,
    Package,
    Settings,
    ChevronRight,
    AlertCircle
} from 'lucide-react';
import { authFetch } from '../../utils/api';

const ProductForm = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [units, setUnits] = useState([]);
    const [warehouses, setWarehouses] = useState([]);

    const [formData, setFormData] = useState({
        name: '',
        category_id: '',
        brand_id: '',
        unit_id: '',
        sku: '',
        barcode: '',
        description: '',
        has_variants: false,
        cost_price: 0,
        selling_price: 0,
        tax_rate: 0,
        alert_quantity: 10,
        track_stock: true,
        status: true,
        initial_stock: 0,
        warehouse_id: '',
        variants: []
    });

    const totalSteps = 4;

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const [catRes, brandRes, unitRes, warehouseRes] = await Promise.all([
                authFetch('/api/admin/categories'),
                authFetch('/api/admin/brands'),
                authFetch('/api/admin/units'),
                authFetch('/api/admin/warehouses')
            ]);

            if (catRes.ok) {
                const catData = await catRes.json();
                setCategories(catData.data || catData);
            }
            if (brandRes.ok) setBrands(await brandRes.json());
            if (unitRes.ok) setUnits(await unitRes.json());
            if (warehouseRes.ok) {
                const whData = await warehouseRes.json();
                setWarehouses(whData.data || whData);
            }
        } catch (err) {
            console.error('Failed to fetch initial data:', err);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            // Transform initial_stock into the array format expected by the backend
            const submissionData = {
                ...formData,
                initial_stock: formData.warehouse_id && formData.initial_stock > 0
                    ? [{ warehouse_id: formData.warehouse_id, quantity: Number(formData.initial_stock) }]
                    : []
            };

            const response = await authFetch('/api/admin/products', {
                method: 'POST',
                body: JSON.stringify(submissionData)
            });

            if (response.ok) {
                navigate('/super-admin/products');
            } else {
                const errorData = await response.json();
                alert('Error: ' + (errorData.message || 'Failed to save product'));
            }
        } catch (err) {
            console.error('Failed to save product:', err);
            alert('An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    const renderStepIcon = (s) => {
        if (s < step) return <Check size={16} className="text-pos-success" />;
        return <span className="text-xs">{s}</span>;
    };

    const steps = [
        { title: 'Basic Info', icon: Settings },
        { title: 'Pricing', icon: DollarSign },
        { title: 'Variants', icon: Layers },
        { title: 'Stock', icon: Package },
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-pos-light">Add New Product</h2>
                    <p className="text-pos-secondary text-sm">Fill in the details to create a new inventory item.</p>
                </div>
                <button className="px-4 py-2 text-pos-secondary hover:text-pos-light transition-colors text-sm font-medium">
                    Cancel & Exit
                </button>
            </div>

            {/* Progress Stepper */}
            <div className="flex items-center justify-between relative px-2">
                <div className="absolute top-5 left-10 right-10 h-0.5 bg-pos-secondary/10 -z-10"></div>
                {steps.map((s, i) => {
                    const Icon = s.icon;
                    const current = i + 1 === step;
                    const completed = i + 1 < step;
                    return (
                        <div key={i} className="flex flex-col items-center space-y-2">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${current ? 'bg-pos-primary border-pos-primary text-white scale-110 shadow-lg shadow-pos-primary/20' :
                                completed ? 'bg-pos-success/10 border-pos-success text-pos-success' :
                                    'bg-pos-dark border-pos-secondary/20 text-pos-secondary'
                                }`}>
                                {renderStepIcon(i + 1)}
                            </div>
                            <span className={`text-[10px] uppercase font-bold tracking-wider ${current ? 'text-pos-primary' : 'text-pos-secondary'}`}>
                                {s.title}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* Form Content Card */}
            <div className="bg-pos-terminal/40 rounded-2xl border border-pos-secondary/10 p-8 shadow-2xl relative overflow-hidden">
                {step === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">Product Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                    placeholder="e.g. Nike Air Max"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">Category</label>
                                <select
                                    name="category_id"
                                    value={formData.category_id}
                                    onChange={handleInputChange}
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">Brand (Optional)</label>
                                <select
                                    name="brand_id"
                                    value={formData.brand_id}
                                    onChange={handleInputChange}
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                >
                                    <option value="">Select Brand</option>
                                    {brands.map(brand => (
                                        <option key={brand.id} value={brand.id}>{brand.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">Unit</label>
                                <select
                                    name="unit_id"
                                    value={formData.unit_id}
                                    onChange={handleInputChange}
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                >
                                    <option value="">Select Unit</option>
                                    {units.map(unit => (
                                        <option key={unit.id} value={unit.id}>{unit.name} ({unit.short_name})</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-pos-secondary uppercase">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none h-32"
                                placeholder="Describe the product benefits..."
                            ></textarea>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">SKU</label>
                                <input
                                    type="text"
                                    name="sku"
                                    value={formData.sku}
                                    onChange={handleInputChange}
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                    placeholder="Inventory ID"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">Barcode (EAN/UPC)</label>
                                <input
                                    type="text"
                                    name="barcode"
                                    value={formData.barcode}
                                    onChange={handleInputChange}
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                    placeholder="Scan barcode"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">Cost Price</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-pos-secondary">$</span>
                                    <input
                                        type="number"
                                        name="cost_price"
                                        value={formData.cost_price}
                                        onChange={handleInputChange}
                                        className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg pl-8 pr-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">Selling Price</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-pos-secondary">$</span>
                                    <input
                                        type="number"
                                        name="selling_price"
                                        value={formData.selling_price}
                                        onChange={handleInputChange}
                                        className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg pl-8 pr-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">Tax Rate (%)</label>
                                <input
                                    type="number"
                                    name="tax_rate"
                                    value={formData.tax_rate}
                                    onChange={handleInputChange}
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                />
                            </div>
                        </div>
                        <div className="p-4 bg-pos-info/10 border border-pos-info/20 rounded-lg flex items-center space-x-3">
                            <div className="text-pos-info font-bold text-xl">$</div>
                            <div>
                                <h5 className="text-xs font-bold text-pos-light">
                                    Profit Margin: {formData.selling_price > 0 ? (((formData.selling_price - formData.cost_price) / formData.selling_price) * 100).toFixed(1) : 0}%
                                </h5>
                                <p className="text-[10px] text-pos-secondary">Calculated based on cost and selling price per unit.</p>
                            </div>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-pos-light">Has Variants?</h4>
                            <div
                                onClick={() => setFormData(p => ({ ...p, has_variants: !p.has_variants }))}
                                className={`w-12 h-6 rounded-full relative cursor-pointer p-1 transition-colors ${formData.has_variants ? 'bg-pos-primary' : 'bg-pos-secondary/30'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full absolute transition-all ${formData.has_variants ? 'right-1' : 'left-1'}`}></div>
                            </div>
                        </div>
                        {formData.has_variants ? (
                            <div className="space-y-4">
                                <div className="p-4 bg-pos-dark/50 border border-pos-secondary/10 rounded-xl flex items-center justify-between group">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-10 h-10 rounded-lg bg-pos-primary/10 flex items-center justify-center font-bold text-pos-primary">XL</div>
                                        <div>
                                            <p className="text-sm font-bold">Extra Large / Black</p>
                                            <p className="text-[10px] text-pos-secondary uppercase font-bold tracking-widest">SKU: NIK-XL-BLK</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <p className="text-sm font-bold">$150.00</p>
                                        <Trash2 size={18} className="text-pos-danger opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity" />
                                    </div>
                                </div>
                                <button className="w-full py-3 border border-dashed border-pos-primary/30 text-pos-primary rounded-xl flex items-center justify-center space-x-2 hover:bg-pos-primary/5 transition-all font-bold text-sm">
                                    <Plus size={18} />
                                    <span>Add Variation Option</span>
                                </button>
                            </div>
                        ) : (
                            <div className="p-6 border-2 border-dashed border-pos-secondary/20 rounded-xl flex flex-col items-center">
                                <Layers className="text-pos-secondary mb-3" size={32} />
                                <p className="text-xs text-pos-secondary text-center max-w-xs">Simple product with no variations selected.</p>
                            </div>
                        )}
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">Initial Stock</label>
                                <input
                                    type="number"
                                    name="initial_stock"
                                    value={formData.initial_stock}
                                    onChange={handleInputChange}
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                    placeholder="0"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-pos-secondary uppercase">Warehouse</label>
                                <select
                                    name="warehouse_id"
                                    value={formData.warehouse_id}
                                    onChange={handleInputChange}
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                >
                                    <option value="">Select Warehouse</option>
                                    {warehouses.map(wh => (
                                        <option key={wh.id} value={wh.id}>{wh.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-pos-secondary uppercase">Alert Quantity (Low Stock)</label>
                            <input
                                type="number"
                                name="alert_quantity"
                                value={formData.alert_quantity}
                                onChange={handleInputChange}
                                className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg px-4 py-2.5 text-pos-light focus:border-pos-primary focus:outline-none"
                                placeholder="10"
                            />
                        </div>
                    </div>
                )}

                {/* Navigation Buttons */}
                <div className="mt-12 pt-8 border-t border-pos-secondary/10 flex items-center justify-between">
                    <button
                        onClick={() => step > 1 ? setStep(s => s - 1) : navigate('/super-admin/products')}
                        className="flex items-center space-x-2 px-6 py-2.5 rounded-lg text-pos-secondary hover:text-pos-light transition-all font-medium disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <ArrowLeft size={18} className={step === 1 ? 'rotate-180' : ''} />
                        <span>{step === 1 ? 'Cancel' : 'Back'}</span>
                    </button>

                    {step < totalSteps ? (
                        <button
                            onClick={() => setStep(s => s + 1)}
                            className="flex items-center space-x-2 px-8 py-2.5 bg-pos-primary text-white rounded-lg hover:bg-pos-primary/90 shadow-lg shadow-pos-primary/20 transition-all font-bold"
                        >
                            <span>Continue</span>
                            <ArrowRight size={18} />
                        </button>
                    ) : (
                        <button
                            onClick={handleSave}
                            disabled={loading}
                            className="flex items-center space-x-2 px-8 py-2.5 bg-pos-success text-white rounded-lg hover:bg-pos-success/90 shadow-lg shadow-pos-success/20 transition-all font-bold disabled:opacity-50"
                        >
                            {loading ? (
                                <span className="animate-pulse">Saving...</span>
                            ) : (
                                <>
                                    <Check size={18} />
                                    <span>Save Product</span>
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductForm;
