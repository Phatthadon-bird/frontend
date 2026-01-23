'use client';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

export default function UsersPage() {
  const router = useRouter();
  
  // --- State ---
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal & Form State
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({
    firstname: '', fullname: '', lastname: '', username: '',
    password: '', address: '', sex: '', birthday: '', phone: ''
  });

  // 🔗 BASE API
  const API_BASE = "https://backend-kohl-gamma-99.vercel.app/api";

  // --- Helpers ---
  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  };

  // ตรวจสอบ Login
  useEffect(() => {
    const token = getToken();
    if (!token) router.replace('/login');
  }, [router]);

  // --- API Functions ---

  // 1. Fetch Users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = getToken();
      if (!token) return;

      const res = await fetch(`${API_BASE}/users`, {
          headers: {
              'Accept': 'application/json',
              'Authorization': `Bearer ${token}`
          }
      });

      if (!res.ok) throw new Error('Failed to fetch data');
      const data = await res.json();
      setItems(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // 2. Delete User
  const handleDelete = (id) => {
    const token = getToken();
    Swal.fire({
      title: 'ยืนยันการลบ?',
      text: "ข้อมูลจะถูกลบถาวร!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d63031',
      cancelButtonColor: '#636e72',
      confirmButtonText: 'ลบเลย',
      cancelButtonText: 'ยกเลิก',
      background: '#2d3436',
      color: '#fff'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await fetch(`${API_BASE}/users/${id}`, {
            method: 'DELETE',
            headers: { 
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
          });
          if (!res.ok) throw new Error('Failed to delete');
          setItems(prev => prev.filter(item => item.id !== id));
          Swal.fire({
            title: 'Deleted!',
            text: 'ลบข้อมูลเรียบร้อย',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false,
            background: '#2d3436',
            color: '#fff'
          });
        } catch (error) {
          Swal.fire({title: 'Error', text: 'ลบข้อมูลไม่สำเร็จ', icon: 'error', background: '#2d3436', color: '#fff'});
        }
      }
    });
  };

  // 3. Submit Form (Create / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = getToken();
    if (!token) return;

    try {
        let url = `${API_BASE}/users`;
        let method = 'POST';
        const payload = { ...formData };

        if (isEditMode) {
            url = `${url}/${currentId}`;
            method = 'PUT';
            // ถ้าแก้ไขและไม่กรอกรหัสผ่าน ให้ลบ field password ออก (เพื่อใช้รหัสเดิม)
            if (!payload.password) delete payload.password;
        } else {
            // ถ้าสร้างใหม่ ต้องมีรหัสผ่าน
            if (!payload.password) {
                Swal.fire({title:'แจ้งเตือน', text:'กรุณากรอกรหัสผ่าน', icon:'warning', background:'#2d3436', color:'#fff'});
                return;
            }
        }

        const res = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            closeModal();
            fetchUsers();
            Swal.fire({
                icon: 'success',
                title: isEditMode ? 'แก้ไขสำเร็จ' : 'เพิ่มผู้ใช้สำเร็จ',
                background: '#2d3436', color: '#fff',
                timer: 1500, showConfirmButton: false
            });
        } else {
            const err = await res.json();
            Swal.fire({title:'Error', text: err.message || 'ทำรายการไม่สำเร็จ', icon:'error', background:'#2d3436', color:'#fff'});
        }
    } catch (error) {
        console.error(error);
        Swal.fire({title:'Error', text:'เกิดข้อผิดพลาดในการเชื่อมต่อ', icon:'error', background:'#2d3436', color:'#fff'});
    }
  };

  // --- Modal Logic ---
  const handleInputChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const openCreateModal = () => {
    setIsEditMode(false); setCurrentId(null);
    setFormData({ firstname: '', fullname: '', lastname: '', username: '', password: '', address: '', sex: '', birthday: '', phone: '' });
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setIsEditMode(true); setCurrentId(user.id);
    let bday = '';
    // แปลงวันที่ให้ลงใน input type="date"
    if (user.birthday) {
        try { bday = new Date(user.birthday).toISOString().split('T')[0]; } catch(e){}
    }
    setFormData({
        firstname: user.firstname || '', fullname: user.fullname || '', lastname: user.lastname || '',
        username: user.username || '', password: '', address: user.address || '',
        sex: user.sex || '', birthday: bday, phone: user.phone || ''
    });
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  // Logout
  const handleLogout = () => {
    Swal.fire({
      title: 'Sign Out?',
      text: 'ต้องการออกจากระบบหรือไม่?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d63031',
      cancelButtonColor: '#636e72',
      confirmButtonText: 'Sign Out',
      background: '#2d3436',
      color: '#fff'
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.clear();
        router.replace('/login1');
      } 
    });
  };

  // Filter Logic
  const filteredItems = items.filter(item => {
    const search = searchTerm.trim().toLowerCase();
    return (
      (item.firstname?.toLowerCase().includes(search)) ||
      (item.lastname?.toLowerCase().includes(search)) ||
      (item.username?.toLowerCase().includes(search)) ||
      (item.fullname?.toLowerCase().includes(search))
    );
  });

  return (
    <div className="dark-theme min-vh-100 py-5 position-relative overflow-hidden">
      
      {/* Background Effect */}
      <div className="glow-bg"></div>

      <div className="container position-relative z-1">
        
        {/* Header */}
        <div className="row align-items-center mb-5">
            <div className="col-md-6">
                <div className="d-flex align-items-center gap-3">
                    <div className="icon-box-lg bg-gradient-red shadow-neon">
                        <i className="bi bi-person-fill-gear text-white fs-2"></i>
                    </div>
                    <div>
                        <h2 className="fw-black text-uppercase mb-0 tracking-wide text-white">
                            User <span className="text-danger">Manager</span>
                        </h2>
                        <p className="text-secondary mb-0 small">Total: {filteredItems.length} Users</p>
                    </div>
                </div>
            </div>
            <div className="col-md-6 mt-4 mt-md-0">
                <div className="d-flex gap-2 justify-content-md-end align-items-center flex-wrap">
                    <button onClick={openCreateModal} className="btn btn-danger btn-gradient rounded-pill px-4 fw-bold shadow-neon hover-lift">
                        <i className="bi bi-plus-lg me-2"></i> New User
                    </button>
                    <button onClick={handleLogout} className="btn btn-dark border-secondary text-secondary hover-text-white rounded-pill px-4 fw-bold">
                        <i className="bi bi-box-arrow-right me-2"></i> Logout
                    </button>
                </div>
            </div>
        </div>

        {/* Search Bar */}
        <div className="glass-card p-3 mb-4 rounded-4 d-flex align-items-center gap-3">
            <div className="search-wrapper flex-grow-1">
                <i className="bi bi-search text-secondary"></i>
                <input 
                    type="text" 
                    className="form-control dark-input rounded-pill ps-5" 
                    placeholder="Search by Name, Username..." 
                    value={searchTerm} 
                    onChange={e => setSearchTerm(e.target.value)} 
                />
            </div>
        </div>

        {/* Table */}
        <div className="glass-card p-0 overflow-hidden rounded-4">
            <div className="table-responsive">
                <table className="table table-dark table-hover align-middle mb-0 custom-table">
                    <thead>
                        <tr>
                            <th className="py-4 ps-4">#</th>
                            <th className="py-4">USER PROFILE</th>
                            <th className="py-4">USERNAME</th>
                            <th className="py-4 text-center">GENDER</th>
                            <th className="py-4 text-center">ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" className="text-center py-5 text-secondary"><div className="spinner-border text-danger me-2"></div> Loading...</td></tr>
                        ) : filteredItems.length > 0 ? (
                            filteredItems.map((item, index) => (
                                <tr key={item.id} className="row-hover">
                                    <td className="ps-4 text-secondary">#{index + 1}</td>
                                    <td>
                                        <div className="d-flex align-items-center">
                                            <div className="avatar-circle me-3 bg-dark-subtle border border-secondary text-white">
                                                {item.firstname ? item.firstname.charAt(0).toUpperCase() : '?'}
                                            </div>
                                            <div>
                                                <div className="fw-bold text-white">{item.firstname} {item.fullname}</div>
                                                <div className="small text-secondary">{item.lastname}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="badge bg-dark border border-secondary text-secondary font-monospace px-3 py-2 rounded-pill">
                                            @{item.username}
                                        </span>
                                    </td>
                                    <td className="text-center">
                                        {item.sex === 'ชาย' && <i className="bi bi-gender-male text-info fs-5" title="Male"></i>}
                                        {item.sex === 'หญิง' && <i className="bi bi-gender-female text-danger fs-5" title="Female"></i>}
                                        {!['ชาย','หญิง'].includes(item.sex) && <span className="text-secondary">-</span>}
                                    </td>
                                    <td className="text-center">
                                        <div className="d-flex justify-content-center gap-2">
                                            {/* ปุ่ม Edit เปิด Modal */}
                                            <button onClick={() => openEditModal(item)} className="btn btn-icon btn-dark text-warning border-secondary">
                                                <i className="bi bi-pencil-fill"></i>
                                            </button>
                                            <button className="btn btn-icon btn-dark text-danger border-secondary" onClick={() => handleDelete(item.id)}>
                                                <i className="bi bi-trash-fill"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="5" className="text-center py-5 text-secondary">No Users Found</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>

      </div>

      {/* --- MODAL (POPUP) --- */}
      {showModal && (
        <>
        <div className="modal-backdrop fade show" style={{backgroundColor:'rgba(0,0,0,0.8)'}}></div>
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content dark-modal border-0 shadow-lg">
              <div className="modal-header border-bottom border-secondary border-opacity-25">
                <h5 className="modal-title fw-bold text-white">
                    <span className={`me-2 badge ${isEditMode ? 'bg-warning text-dark' : 'bg-danger'}`}>{isEditMode ? 'EDIT' : 'NEW'}</span>
                    User Information
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
              </div>
              <div className="modal-body p-4">
                <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                        {/* Avatar / Title */}
                        <div className="col-md-2">
                            <label className="form-label text-secondary small text-uppercase">Title</label>
                            <select className="form-select dark-input" name="firstname" value={formData.firstname} onChange={handleInputChange}>
                                <option value="">...</option>
                                <option value="นาย">นาย</option>
                                <option value="นาง">นาง</option>
                                <option value="นางสาว">นางสาว</option>
                            </select>
                        </div>
                        <div className="col-md-5">
                            <label className="form-label text-secondary small text-uppercase">First Name</label>
                            <input type="text" className="form-control dark-input" name="fullname" value={formData.fullname} onChange={handleInputChange} required />
                        </div>
                        <div className="col-md-5">
                            <label className="form-label text-secondary small text-uppercase">Last Name</label>
                            <input type="text" className="form-control dark-input" name="lastname" value={formData.lastname} onChange={handleInputChange} required />
                        </div>

                        <div className="col-12"><hr className="border-secondary border-opacity-25 my-2" /></div>

                        <div className="col-md-6">
                            <label className="form-label text-secondary small text-uppercase">Username</label>
                            <input type="text" className="form-control dark-input" name="username" value={formData.username} onChange={handleInputChange} required />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label text-secondary small text-uppercase">Password {isEditMode && <span className="text-muted">(Blank to keep)</span>}</label>
                            <input type="password" className="form-control dark-input" name="password" value={formData.password} onChange={handleInputChange} placeholder={!isEditMode ? "Required" : ""} required={!isEditMode} />
                        </div>

                        <div className="col-md-4">
                            <label className="form-label text-secondary small text-uppercase">Phone</label>
                            <input type="tel" className="form-control dark-input" name="phone" value={formData.phone} onChange={handleInputChange} />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label text-secondary small text-uppercase">Birthday</label>
                            <input type="date" className="form-control dark-input" name="birthday" value={formData.birthday} onChange={handleInputChange} />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label text-secondary small text-uppercase">Gender</label>
                            <div className="d-flex gap-2">
                                <div className="form-check">
                                    <input className="form-check-input" type="radio" name="sex" id="m" value="ชาย" checked={formData.sex === 'ชาย'} onChange={handleInputChange}/>
                                    <label className="form-check-label text-white" htmlFor="m">Male</label>
                                </div>
                                <div className="form-check">
                                    <input className="form-check-input" type="radio" name="sex" id="f" value="หญิง" checked={formData.sex === 'หญิง'} onChange={handleInputChange}/>
                                    <label className="form-check-label text-white" htmlFor="f">Female</label>
                                </div>
                            </div>
                        </div>

                        <div className="col-12">
                            <label className="form-label text-secondary small text-uppercase">Address</label>
                            <textarea className="form-control dark-input" name="address" rows="2" value={formData.address} onChange={handleInputChange}></textarea>
                        </div>
                    </div>

                    <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top border-secondary border-opacity-25">
                        <button type="button" className="btn btn-dark border-secondary text-light" onClick={closeModal}>Cancel</button>
                        <button type="submit" className="btn btn-danger fw-bold shadow-neon">
                            <i className="bi bi-save me-2"></i> Save Changes
                        </button>
                    </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        </>
      )}

      {/* Styles */}
      <style jsx global>{`
        :root {
            --bg-dark: #0f1012;
            --accent-red: #e74c3c;
        }
        body { background-color: var(--bg-dark); color: #ecf0f1; font-family: 'Inter', sans-serif; }
        
        .dark-theme { background-color: var(--bg-dark); }
        .glow-bg {
            position: absolute; top: -20%; right: -10%; width: 50%; height: 50%;
            background: radial-gradient(circle, rgba(231,76,60,0.1) 0%, rgba(0,0,0,0) 70%);
            pointer-events: none; z-index: 0;
        }

        .glass-card {
            background: rgba(27, 30, 33, 0.85); backdrop-filter: blur(12px);
            border: 1px solid rgba(255,255,255,0.08); box-shadow: 0 8px 32px rgba(0,0,0,0.3);
        }

        .icon-box-lg {
            width: 60px; height: 60px; border-radius: 16px;
            display: flex; align-items: center; justify-content: center;
            background: linear-gradient(135deg, #ff4757, #c0392b);
        }
        .shadow-neon { box-shadow: 0 4px 15px rgba(231, 76, 60, 0.5); }

        .search-wrapper { position: relative; }
        .search-wrapper i { position: absolute; top: 50%; left: 15px; transform: translateY(-50%); }
        .dark-input {
            background-color: #121416 !important; border: 1px solid rgba(255,255,255,0.1); color: #fff !important;
        }
        .dark-input:focus { border-color: var(--accent-red); box-shadow: 0 0 0 2px rgba(231, 76, 60, 0.2); }

        .custom-table thead th {
            background-color: rgba(0,0,0,0.3); color: #b2bec3; font-size: 0.75rem; letter-spacing: 1px;
            border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .row-hover { transition: 0.2s; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .row-hover:hover { background-color: rgba(255,255,255,0.03); }
        
        .avatar-circle {
            width: 40px; height: 40px; border-radius: 10px;
            display: flex; align-items: center; justify-content: center; font-weight: bold;
        }
        .btn-icon {
            width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center;
            border-radius: 8px; transition: 0.2s;
        }
        .btn-icon:hover { transform: scale(1.1); background: rgba(255,255,255,0.1); }
        
        .btn-gradient { background: linear-gradient(90deg, #ff4757, #ff6b81); border: none; transition: 0.3s; }
        .hover-lift:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(231, 76, 60, 0.4); }

        .dark-modal { background-color: #222529; color: #fff; border: 1px solid rgba(255,255,255,0.1); }
        .btn-close-white { filter: invert(1); }
      `}</style>
    </div>
  );
}