import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  IoArrowBack,
  IoCloudUploadOutline,
  IoImageOutline,
  IoTrashOutline,
  IoCubeOutline,
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import { getDish, createDish, updateDish, generate3DModelWithTripo } from '../services/api';

const CATEGORIES = ['Starters', 'Mains', 'Desserts', 'Drinks', 'Specials'];

const DishFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = id && id !== 'new';

  const imageInputRef = useRef(null);
  const modelInputRef = useRef(null);
  const usdzInputRef = useRef(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating3D, setIsGenerating3D] = useState(false);
  const [isFetching, setIsFetching] = useState(isEditing);

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Starters',
    isAvailable: true,
    isFeatured: false,
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [modelFile, setModelFile] = useState(null);
  const [usdzFile, setUsdzFile] = useState(null);

  // Existing file URLs (for editing)
  const [existingImage, setExistingImage] = useState(null);
  const [existingModel, setExistingModel] = useState(null);
  const [existingUsdz, setExistingUsdz] = useState(null);

  // Load existing dish for editing
  useEffect(() => {
    if (!isEditing) return;

    const fetchDish = async () => {
      try {
        const dish = await getDish(id);
        setForm({
          name: dish.name,
          description: dish.description || '',
          price: dish.price.toString(),
          category: dish.category,
          isAvailable: dish.isAvailable,
          isFeatured: dish.isFeatured,
        });
        if (dish.imageUrl) setExistingImage(dish.imageUrl);
        if (dish.modelUrl) setExistingModel(dish.modelUrl);
        if (dish.usdzUrl) setExistingUsdz(dish.usdzUrl);
      } catch (err) {
        toast.error('Failed to load dish');
        navigate('/');
      } finally {
        setIsFetching(false);
      }
    };
    fetchDish();
  }, [id, isEditing, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setExistingImage(null);
  };

  const handleModelSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.glb') && !file.name.endsWith('.gltf')) {
      toast.error('Please select a .glb or .gltf file');
      return;
    }
    setModelFile(file);
    setExistingModel(null);
  };

  const handleUsdzSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.usdz')) {
      toast.error('Please select a .usdz file');
      return;
    }
    setUsdzFile(file);
    setExistingUsdz(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.price || !form.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('price', form.price);
      formData.append('category', form.category);
      formData.append('isAvailable', form.isAvailable.toString());
      formData.append('isFeatured', form.isFeatured.toString());

      if (imageFile) formData.append('image', imageFile);
      if (modelFile) formData.append('model', modelFile);
      if (usdzFile) formData.append('usdz', usdzFile);

      if (isEditing) {
        await updateDish(id, formData);
        toast.success('Dish updated successfully!');
      } else {
        await createDish(formData);
        toast.success('Dish created successfully!');
      }

      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save dish');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="min-h-screen bg-charcoal flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-surface border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-charcoal">
      {/* Top Bar */}
      <header className="border-b border-white/[0.06] bg-surface/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg hover:bg-surface text-muted hover:text-off-white transition-colors"
          >
            <IoArrowBack className="text-lg" />
          </button>
          <h1 className="font-serif text-lg font-semibold">
            {isEditing ? 'Edit Dish' : 'Add New Dish'}
          </h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="card p-5 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-off-white">Basic Information</h2>

            <div>
              <label className="block text-sm text-muted mb-1.5">
                Dish Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleInputChange}
                placeholder="e.g. Truffle Mushroom Risotto"
                required
                className="input-field"
                id="dish-name"
              />
            </div>

            <div>
              <label className="block text-sm text-muted mb-1.5">Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleInputChange}
                placeholder="A brief description of the dish..."
                rows={3}
                className="input-field resize-none"
                id="dish-description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-muted mb-1.5">
                  Price (₹) <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  step="1"
                  required
                  className="input-field"
                  id="dish-price"
                />
              </div>
              <div>
                <label className="block text-sm text-muted mb-1.5">
                  Category <span className="text-red-400">*</span>
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleInputChange}
                  className="input-field appearance-none cursor-pointer"
                  id="dish-category"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-surface text-off-white">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isAvailable"
                  checked={form.isAvailable}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded border-white/20 bg-surface text-gold focus:ring-gold/30 accent-gold"
                />
                <span className="text-sm text-off-white">Available on menu</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={form.isFeatured}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded border-white/20 bg-surface text-gold focus:ring-gold/30 accent-gold"
                />
                <span className="text-sm text-off-white">Featured (Chef's Special)</span>
              </label>
            </div>
          </div>

          {/* Image Upload */}
          <div className="card p-5 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-off-white flex items-center gap-2">
              <IoImageOutline className="text-gold" />
              Dish Photo
            </h2>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
              className="hidden"
              id="image-upload"
            />

            {imagePreview || existingImage ? (
              <div className="relative group">
                <img
                  src={imagePreview || existingImage}
                  alt="Dish preview"
                  className="w-full h-48 object-cover rounded-xl"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="btn-secondary text-sm"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(null); setExistingImage(null); }}
                    className="btn-danger text-sm"
                  >
                    <IoTrashOutline />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="w-full border-2 border-dashed border-white/10 rounded-xl p-8 
                           flex flex-col items-center gap-2 text-muted hover:border-gold/30 
                           hover:text-gold transition-colors"
              >
                <IoCloudUploadOutline className="text-3xl" />
                <span className="text-sm">Click to upload dish photo</span>
                <span className="text-xs text-muted-dark">JPG, PNG, or WebP</span>
              </button>
            )}
          </div>

          {/* 3D Model Upload */}
          <div className="card p-5 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-off-white flex items-center gap-2">
              <IoCubeOutline className="text-gold" />
              3D Models (for AR)
            </h2>

            {/* GLB Upload */}
            <div>
              <label className="block text-sm text-muted mb-2">
                GLB Model <span className="text-muted-dark">(Android / Desktop AR)</span>
              </label>
              <input
                ref={modelInputRef}
                type="file"
                accept=".glb,.gltf"
                onChange={handleModelSelect}
                className="hidden"
                id="model-upload"
              />
              {modelFile || existingModel ? (
                <div className="flex items-center justify-between p-3 bg-surface rounded-xl border border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <IoCubeOutline className="text-gold" />
                    <span className="text-sm text-off-white">
                      {modelFile ? modelFile.name : 'Existing model'}
                    </span>
                    {modelFile && (
                      <span className="text-xs text-muted-dark">
                        ({(modelFile.size / 1024 / 1024).toFixed(1)} MB)
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => { setModelFile(null); setExistingModel(null); }}
                    className="p-1 text-muted hover:text-red-400 transition-colors"
                  >
                    <IoTrashOutline />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => modelInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-white/10 rounded-xl p-6 
                             flex flex-col items-center gap-2 text-muted hover:border-gold/30 
                             hover:text-gold transition-colors"
                >
                  <IoCloudUploadOutline className="text-2xl" />
                  <span className="text-sm">Upload .glb file</span>
                </button>
              )}
            </div>

            {/* USDZ Upload */}
            <div>
              <label className="block text-sm text-muted mb-2">
                USDZ Model <span className="text-muted-dark">(iOS AR Quick Look — optional)</span>
              </label>
              <input
                ref={usdzInputRef}
                type="file"
                accept=".usdz"
                onChange={handleUsdzSelect}
                className="hidden"
                id="usdz-upload"
              />
              {usdzFile || existingUsdz ? (
                <div className="flex items-center justify-between p-3 bg-surface rounded-xl border border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <IoCubeOutline className="text-gold" />
                    <span className="text-sm text-off-white">
                      {usdzFile ? usdzFile.name : 'Existing USDZ model'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setUsdzFile(null); setExistingUsdz(null); }}
                    className="p-1 text-muted hover:text-red-400 transition-colors"
                  >
                    <IoTrashOutline />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => usdzInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-white/10 rounded-xl p-6 
                             flex flex-col items-center gap-2 text-muted hover:border-gold/30 
                             hover:text-gold transition-colors"
                >
                  <IoCloudUploadOutline className="text-2xl" />
                  <span className="text-sm">Upload .usdz file (optional)</span>
                </button>
              )}
            </div>

            {/* Tripo AI Auto Generation Button */}
            <div className="p-4 bg-gradient-to-r from-gold/10 via-surface to-gold/5 border border-gold/30 rounded-xl space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-gold flex items-center gap-1.5">
                    ✨ Tripo AI 3D Model Generator
                  </h3>
                  <p className="text-xs text-muted">
                    Automatically convert your dish photo into a 3D AR model using Tripo AI
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isGenerating3D || (!imageFile && !existingImage)}
                  onClick={async () => {
                    if (!imageFile && !existingImage) {
                      toast.error('Please upload a dish photo first');
                      return;
                    }
                    setIsGenerating3D(true);
                    const toastId = toast.loading('Generating 3D model with Tripo AI... (takes ~30-60 sec)');
                    try {
                      const res = await generate3DModelWithTripo({
                        imageFile,
                        imageUrl: existingImage,
                        dishId: isEditing ? id : null,
                      });
                      if (res.modelUrl) {
                        setExistingModel(res.modelUrl);
                        setModelFile(null);
                        toast.success('✨ 3D Model generated successfully!', { id: toastId });
                      }
                    } catch (err) {
                      console.error(err);
                      toast.error(err.response?.data?.message || 'Failed to generate 3D model with Tripo AI', { id: toastId });
                    } finally {
                      setIsGenerating3D(false);
                    }
                  }}
                  className="px-4 py-2 bg-gradient-gold text-charcoal font-semibold text-xs rounded-lg hover:shadow-glow-gold transition-all duration-300 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isGenerating3D ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-charcoal/30 border-t-charcoal rounded-full animate-spin" />
                      Generating 3D...
                    </>
                  ) : (
                    <>✨ Auto-Generate with Tripo AI</>
                  )}
                </button>
              </div>
            </div>

            <p className="text-xs text-muted-dark">
              💡 You can also generate 3D models for free at{' '}
              <a href="https://meshy.ai" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                meshy.ai
              </a>{' '}
              or{' '}
              <a href="https://tripo3d.ai" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                tripo3d.ai
              </a>{' '}
              and upload manually above.
            </p>
          </div>

          {/* Submit */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary min-w-[140px]"
              id="dish-submit"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-charcoal/30 border-t-charcoal rounded-full animate-spin" />
              ) : isEditing ? (
                'Update Dish'
              ) : (
                'Create Dish'
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default DishFormPage;
