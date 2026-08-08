import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoAddOutline,
  IoTrashOutline,
  IoCreateOutline,
  IoRestaurantOutline,
  IoLogOutOutline,
  IoQrCodeOutline,
  IoDownloadOutline,
  IoEyeOutline,
} from 'react-icons/io5';
import { TbAugmentedReality } from 'react-icons/tb';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getAllDishes, deleteDish, generateQR } from '../services/api';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { logout, admin } = useAuth();
  const [dishes, setDishes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [qrUrl, setQrUrl] = useState('http://localhost:5173');
  const [qrCode, setQrCode] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchDishes = async () => {
    try {
      const data = await getAllDishes();
      setDishes(data);
    } catch (err) {
      toast.error('Failed to load dishes');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDishes();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteDish(id);
      setDishes((prev) => prev.filter((d) => d._id !== id));
      toast.success('Dish deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error('Failed to delete dish');
    }
  };

  const handleGenerateQR = async () => {
    try {
      const data = await generateQR(qrUrl);
      setQrCode(data.qrCode);
      toast.success('QR code generated');
    } catch (err) {
      toast.error('Failed to generate QR code');
    }
  };

  const stats = {
    total: dishes.length,
    categories: [...new Set(dishes.map((d) => d.category))].length,
    featured: dishes.filter((d) => d.isFeatured).length,
    withAR: dishes.filter((d) => d.modelUrl).length,
  };

  return (
    <div className="min-h-screen bg-charcoal">
      {/* Top Bar */}
      <header className="border-b border-white/[0.06] bg-surface/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold to-gold-light flex items-center justify-center">
              <IoRestaurantOutline className="text-charcoal text-lg" />
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold">
                <span className="text-gold">AR</span>oma Admin
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-muted text-sm">{admin?.email}</span>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="p-2 rounded-lg bg-surface border border-white/[0.06] text-muted hover:text-red-400 hover:border-red-400/30 transition-colors"
              title="Logout"
            >
              <IoLogOutOutline className="text-lg" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Dishes', value: stats.total, icon: IoRestaurantOutline },
            { label: 'Categories', value: stats.categories, icon: IoEyeOutline },
            { label: 'Featured', value: stats.featured, icon: IoCreateOutline },
            { label: 'With AR Model', value: stats.withAR, icon: TbAugmentedReality },
          ].map(({ label, value, icon: Icon }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="stat-card"
            >
              <div className="flex items-center justify-between">
                <span className="text-muted text-sm">{label}</span>
                <Icon className="text-gold text-lg" />
              </div>
              <span className="text-2xl font-bold text-off-white">{value}</span>
            </motion.div>
          ))}
        </div>

        {/* Actions Row */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => navigate('/dish/new')}
            className="btn-primary"
            id="add-dish-btn"
          >
            <IoAddOutline className="text-lg" />
            Add New Dish
          </button>
        </div>

        {/* QR Code Generator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <IoQrCodeOutline className="text-gold text-xl" />
            <h2 className="font-serif text-lg font-semibold">QR Code Generator</h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              value={qrUrl}
              onChange={(e) => setQrUrl(e.target.value)}
              placeholder="Enter your menu URL"
              className="input-field flex-1"
              id="qr-url-input"
            />
            <button onClick={handleGenerateQR} className="btn-primary whitespace-nowrap">
              Generate QR
            </button>
          </div>
          {qrCode && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 flex flex-col items-center gap-3"
            >
              <img src={qrCode} alt="QR Code" className="w-48 h-48 rounded-xl" />
              <a
                href={qrCode}
                download="aroma-qr.png"
                className="btn-secondary text-sm"
              >
                <IoDownloadOutline />
                Download QR
              </a>
            </motion.div>
          )}
        </motion.div>

        {/* Dishes Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card overflow-hidden"
        >
          <div className="p-5 border-b border-white/[0.06]">
            <h2 className="font-serif text-lg font-semibold">All Dishes</h2>
          </div>

          {isLoading ? (
            <div className="p-10 text-center">
              <div className="w-8 h-8 border-2 border-surface border-t-gold rounded-full animate-spin mx-auto" />
            </div>
          ) : dishes.length === 0 ? (
            <div className="p-10 text-center text-muted">
              <IoRestaurantOutline className="text-4xl mx-auto mb-2 text-muted-dark" />
              <p>No dishes yet. Add your first dish!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    <th className="text-left px-5 py-3 text-muted text-xs uppercase tracking-wider font-medium">Dish</th>
                    <th className="text-left px-5 py-3 text-muted text-xs uppercase tracking-wider font-medium">Category</th>
                    <th className="text-left px-5 py-3 text-muted text-xs uppercase tracking-wider font-medium">Price</th>
                    <th className="text-center px-5 py-3 text-muted text-xs uppercase tracking-wider font-medium">AR</th>
                    <th className="text-center px-5 py-3 text-muted text-xs uppercase tracking-wider font-medium">Status</th>
                    <th className="text-right px-5 py-3 text-muted text-xs uppercase tracking-wider font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {dishes.map((dish) => (
                      <motion.tr
                        key={dish._id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="border-b border-white/[0.04] hover:bg-surface/50 transition-colors"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            {dish.imageUrl ? (
                              <img
                                src={dish.imageUrl}
                                alt={dish.name}
                                className="w-10 h-10 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center">
                                <IoRestaurantOutline className="text-muted-dark" />
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-off-white text-sm">{dish.name}</p>
                              {dish.isFeatured && (
                                <span className="text-gold text-[10px] uppercase tracking-wider">★ Featured</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span className="px-2 py-1 bg-maroon/20 rounded text-xs text-off-white/70">
                            {dish.category}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-gold font-semibold">₹{dish.price}</td>
                        <td className="px-5 py-3 text-center">
                          {dish.modelUrl ? (
                            <TbAugmentedReality className="text-gold text-lg mx-auto" />
                          ) : (
                            <span className="text-muted-dark text-xs">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-center">
                          <span
                            className={`px-2 py-1 rounded text-xs ${
                              dish.isAvailable
                                ? 'bg-green-900/30 text-green-400'
                                : 'bg-red-900/30 text-red-400'
                            }`}
                          >
                            {dish.isAvailable ? 'Active' : 'Hidden'}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => navigate(`/dish/${dish._id}`)}
                              className="p-2 rounded-lg hover:bg-surface text-muted hover:text-gold transition-colors"
                              title="Edit"
                            >
                              <IoCreateOutline />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(dish)}
                              className="p-2 rounded-lg hover:bg-maroon/20 text-muted hover:text-red-400 transition-colors"
                              title="Delete"
                            >
                              <IoTrashOutline />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </main>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
            onClick={() => setDeleteTarget(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="card p-6 max-w-sm w-full space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-serif text-lg font-semibold">Delete Dish?</h3>
              <p className="text-muted text-sm">
                Are you sure you want to delete <strong className="text-off-white">{deleteTarget.name}</strong>? 
                This will also remove all associated images and 3D models.
              </p>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setDeleteTarget(null)} className="btn-secondary text-sm">
                  Cancel
                </button>
                <button onClick={() => handleDelete(deleteTarget._id)} className="btn-danger text-sm">
                  <IoTrashOutline />
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardPage;
