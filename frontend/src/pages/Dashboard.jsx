import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter & Sort State
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAtDesc');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [currentItemId, setCurrentItemId] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [formError, setFormError] = useState('');

  // Fetch Items from server with query filters/sorting
  const fetchItems = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (sortBy) params.sortBy = sortBy;
      if (priceMin) params.priceMin = priceMin;
      if (priceMax) params.priceMax = priceMax;

      const response = await axios.get(`${API_URL}/items`, { params });
      setItems(response.data);
    } catch (err) {
      console.error('Failed to fetch perfumes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchItems();
    }, 300); // Debounce search/filter changes to reduce server hits

    return () => clearTimeout(delayDebounce);
  }, [search, sortBy, priceMin, priceMax]);

  const resetFilters = () => {
    setSearch('');
    setSortBy('createdAtDesc');
    setPriceMin('');
    setPriceMax('');
  };

  // Open Modal for Create
  const handleOpenCreate = () => {
    setModalMode('create');
    setName('');
    setDescription('');
    setPrice('');
    setImageUrl('');
    setFormError('');
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (item) => {
    setModalMode('edit');
    setCurrentItemId(item._id);
    setName(item.name);
    setDescription(item.description);
    setPrice(item.price);
    setImageUrl(item.imageUrl || '');
    setFormError('');
    setIsModalOpen(true);
  };

  // Handle Create or Update submission
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!name || !description || price === '') {
      setFormError('Name, description, and price are required.');
      return;
    }

    if (Number(price) < 0) {
      setFormError('Price cannot be negative.');
      return;
    }

    try {
      if (modalMode === 'create') {
        await axios.post(`${API_URL}/items`, { name, description, price: Number(price), imageUrl });
      } else {
        await axios.put(`${API_URL}/items/${currentItemId}`, { name, description, price: Number(price), imageUrl });
      }
      setIsModalOpen(false);
      fetchItems();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to submit form.');
    }
  };

  // Handle Delete
  const handleDelete = async (itemId) => {
    if (!window.confirm('Are you sure you want to remove this exquisite fragrance from the boutique?')) {
      return;
    }
    try {
      await axios.delete(`${API_URL}/items/${itemId}`);
      fetchItems();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete perfume.');
    }
  };

  return (
    <div className="dashboard-wrapper">
      {/* Header Nav */}
      <header className="nav-bar">
        <h1 className="nav-brand">AURA</h1>
        <div className="nav-user">
          <span className="user-tag">Welcome, <span>{user?.username}</span></span>
          <button className="btn btn-secondary" onClick={logout}>Sign Out</button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        
        {/* Title bar with Add button */}
        <div className="catalog-title-bar">
          <h2>Boutique Collection</h2>
          <button className="btn btn-primary" onClick={handleOpenCreate}>
            + Add Fragrance
          </button>
        </div>

        {/* Filter and Control Panel */}
        <div className="glass-card" style={{ padding: '24px', marginBottom: '32px' }}>
          <div className="controls-panel">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Search Catalog</label>
              <input
                type="text"
                className="form-input"
                placeholder="Search name or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Sort By</label>
              <select
                className="form-input"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ appearance: 'none', cursor: 'pointer' }}
              >
                <option value="createdAtDesc">Newest Arrivals</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
                <option value="nameAsc">Name: A to Z</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Price Range ($)</label>
              <div className="price-filter-group">
                <input
                  type="number"
                  className="form-input"
                  placeholder="Min"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                />
                <span style={{ color: 'var(--text-muted)' }}>–</span>
                <input
                  type="number"
                  className="form-input"
                  placeholder="Max"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                />
              </div>
            </div>

            <button className="btn btn-secondary" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--accent-gold)' }}>
            Loading Aura collection...
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card empty-state">
            <svg viewBox="0 0 100 100" fill="none" stroke="currentColor">
              <path d="M40 30h20v6H40zM45 20h10v10H45z" strokeWidth="2"/>
              <path d="M25 36h50a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5V41a5 5 0 0 1 5-5z" strokeWidth="2"/>
            </svg>
            <p style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No Fragrances Found</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Add a new luxury item or modify your search parameters.
            </p>
          </div>
        ) : (
          <div className="perfumes-grid">
            {items.map((item) => {
              const creatorId = item.createdBy?._id || item.createdBy;
              const isOwner = user && creatorId === user.id;

              return (
                <div key={item._id} className="glass-card perfume-card">
                  <div className="perfume-img-wrapper">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="perfume-card-img" />
                    ) : (
                      <div className="perfume-placeholder">
                        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor">
                          <path d="M40 30h20v6H40zM45 20h10v10H45z" strokeWidth="1.5"/>
                          <path d="M25 36h50a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5V41a5 5 0 0 1 5-5z" strokeWidth="1.5"/>
                          <circle cx="50" cy="62" r="10" strokeWidth="1" strokeDasharray="3 3"/>
                        </svg>
                        <span>AURA BOTANICA</span>
                      </div>
                    )}
                  </div>

                  <div className="perfume-info">
                    <h3 className="perfume-name">{item.name}</h3>
                    <p className="perfume-desc">{item.description}</p>
                    
                    <div className="perfume-meta">
                      <span className="perfume-price">${item.price.toFixed(2)}</span>
                      <span className="perfume-creator">
                        by {item.createdBy?.username || 'Unknown'}
                      </span>
                    </div>

                    {/* Conditional owner buttons */}
                    {isOwner && (
                      <div className="perfume-actions">
                        <button
                          className="btn btn-secondary"
                          style={{ flex: 1, padding: '6px 12px', fontSize: '0.85rem' }}
                          onClick={() => handleOpenEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger"
                          style={{ flex: 1, padding: '6px 12px', fontSize: '0.85rem' }}
                          onClick={() => handleDelete(item._id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h3>{modalMode === 'create' ? 'Curate New Fragrance' : 'Edit Masterpiece'}</h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>×</button>
            </div>

            {formError && <div className="error-banner">{formError}</div>}

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label className="form-label">Fragrance Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Oud Saffron Royale"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: '100px', resize: 'vertical' }}
                  placeholder="Describe the scent notes, silage, and character..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Price ($ USD)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="e.g., 245.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Image URL (Optional)</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://images.unsplash.com/..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  {modalMode === 'create' ? 'Add Scent' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
