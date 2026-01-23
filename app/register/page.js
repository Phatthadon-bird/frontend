'use client'
import Link from 'next/link'
import { useState } from 'react'
import Swal from 'sweetalert2'
import { useRouter } from 'next/navigation'

export default function Register() {
  const router = useRouter()

  const [firstname, setFirstname] = useState('')
  const [fullname, setFullname] = useState('')
  const [lastname, setLastname] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [address, setAddress] = useState('')
  const [sex, setSex] = useState('')
  const [birthday, setBirthday] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Validation
    if (password !== confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'รหัสผ่านไม่ตรงกัน',
        text: 'กรุณากรอกรหัสผ่านยืนยันให้ถูกต้อง',
        confirmButtonColor: '#764ba2'
      })
      setIsSubmitting(false)
      return
    }

    if (!agreed) {
      Swal.fire({
        icon: 'warning',
        title: 'ยังไม่ยอมรับเงื่อนไข',
        text: 'กรุณายอมรับข้อกำหนดและเงื่อนไขก่อนสมัครสมาชิก',
        confirmButtonColor: '#764ba2'
      })
      setIsSubmitting(false)
      return
    }

    try {
      // ✅ ใช้ API ใหม่
      const res = await fetch('https://backend-kohl-gamma-99.vercel.app/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstname,
          lastname,
          fullname,
          username,
          password,
          address,
          sex,
          birthday,
        }),
      })

      const data = await res.json()

      if (res.ok) {
        Swal.fire({
          icon: 'success',
          title: 'สมัครสมาชิกสำเร็จ!',
          text: 'บัญชีของคุณถูกสร้างเรียบร้อยแล้ว',
          confirmButtonText: 'ไปที่หน้า Login',
          confirmButtonColor: '#667eea',
          timer: 2000
        }).then(() => {
          router.push('/login1') // หรือ path ที่ถูกต้องของหน้า login
        })
        
        // Reset Form
        setFirstname('')
        setFullname('')
        setLastname('')
        setUsername('')
        setPassword('')
        setConfirmPassword('')
        setAddress('')
        setSex('')
        setBirthday('')
        setAgreed(false)

      } else {
        Swal.fire({
          icon: 'error',
          title: 'เกิดข้อผิดพลาด',
          text: data.message || 'ไม่สามารถสมัครสมาชิกได้',
          confirmButtonColor: '#764ba2'
        })
      }
    } catch (error) {
      console.error('Registration Error:', error)
      Swal.fire({
        icon: 'error',
        title: 'ข้อผิดพลาดเครือข่าย',
        text: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่ภายหลัง',
        confirmButtonColor: '#764ba2'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="page-wrapper">
      <div className="floating-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
        <div className="shape shape-4"></div>
      </div>
      
      <div className="card">
        <div className="card-header">
          <div className="icon-wrapper">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <line x1="19" y1="8" x2="19" y2="14"></line>
              <line x1="22" y1="11" x2="16" y2="11"></line>
            </svg>
          </div>
          <h3 className="card-title">Create Account</h3>
          <p className="card-subtitle">กรุณากรอกข้อมูลให้ครบถ้วนเพื่อเริ่มต้นใช้งาน</p>
        </div>
        
        <div className="form-container">
          <div className="form-grid">
            
            {/* Title */}
            <div className="form-group">
              <label htmlFor="firstname">
                <span className="label-icon">👤</span> คำนำหน้า
              </label>
              <div className="input-wrapper">
                <select
                  id="firstname"
                  className="form-control select-control"
                  value={firstname}
                  onChange={(e) => setFirstname(e.target.value)}
                  required
                >
                  <option value="" disabled hidden>เลือกคำนำหน้า</option>
                  <option value="นาย">นาย</option>
                  <option value="นาง">นาง</option>
                  <option value="นางสาว">นางสาว</option>
                  <option value="เด็กชาย">เด็กชาย</option>
                  <option value="เด็กหญิง">เด็กหญิง</option>
                </select>
              </div>
            </div>

            {/* Fullname */}
            <div className="form-group">
              <label htmlFor="fullname">
                <span className="label-icon">✏️</span> ชื่อจริง
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="fullname"
                  className="form-control"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  placeholder="กรอกชื่อจริง"
                  required
                />
              </div>
            </div>

            {/* Lastname */}
            <div className="form-group">
              <label htmlFor="lastname">
                <span className="label-icon">📝</span> นามสกุล
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="lastname"
                  className="form-control"
                  value={lastname}
                  onChange={(e) => setLastname(e.target.value)}
                  placeholder="กรอกนามสกุล"
                  required
                />
              </div>
            </div>

            {/* Username */}
            <div className="form-group">
              <label htmlFor="username">
                <span className="label-icon">🏷️</span> ชื่อผู้ใช้ (Username)
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="username"
                  className="form-control"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ตั้งชื่อผู้ใช้"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label htmlFor="password">
                <span className="label-icon">🔐</span> รหัสผ่าน
              </label>
              <div className="input-wrapper">
                <input
                  type="password"
                  id="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="ตั้งรหัสผ่าน"
                  required
                  minLength={6}
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label htmlFor="confirmPassword">
                <span className="label-icon">✅</span> ยืนยันรหัสผ่าน
              </label>
              <div className="input-wrapper">
                <input
                  type="password"
                  id="confirmPassword"
                  className="form-control"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                  required
                />
              </div>
            </div>

            {/* Address (Full Width) */}
            <div className="form-group full-width">
              <label htmlFor="address">
                <span className="label-icon">🏠</span> ที่อยู่
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="address"
                  className="form-control"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="กรอกที่อยู่ปัจจุบัน"
                  required
                />
              </div>
            </div>

            {/* Sex */}
            <div className="form-group">
              <label htmlFor="sex">
                <span className="label-icon">⚥</span> เพศ
              </label>
              <div className="input-wrapper">
                <select
                  id="sex"
                  className="form-control select-control"
                  value={sex}
                  onChange={(e) => setSex(e.target.value)}
                  required
                >
                  <option value="" disabled hidden>เลือกเพศ</option>
                  <option value="ชาย">ชาย</option>
                  <option value="หญิง">หญิง</option>
                  <option value="อื่นๆ">อื่นๆ</option>
                </select>
              </div>
            </div>

            {/* Birthday */}
            <div className="form-group">
              <label htmlFor="birthday">
                <span className="label-icon">🎂</span> วันเกิด
              </label>
              <div className="input-wrapper">
                <input
                  type="date"
                  id="birthday"
                  className="form-control"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Checkbox */}
          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="checkbox-input"
              />
              <span className="checkbox-custom"></span>
              <span className="checkbox-text">ฉันยอมรับ <span style={{color: '#667eea', fontWeight: 'bold'}}>ข้อกำหนดและเงื่อนไข</span></span>
            </label>
          </div>

          {/* Submit Button */}
          <div className="button-container">
            <button 
              type="button"
              onClick={handleSubmit}
              className={`btn-submit ${isSubmitting ? 'submitting' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="button-spinner"></span>
                  กำลังสมัครสมาชิก...
                </>
              ) : (
                <>
                  <span className="button-icon">🚀</span>
                  สมัครสมาชิก
                </>
              )}
            </button>
          </div>

          {/* Login Link */}
          <div className="login-link-container">
            <p className="login-text">
              มีบัญชีอยู่แล้ว?{" "}
              <Link href="/login1" className="login-link">
                เข้าสู่ระบบ
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        * { box-sizing: border-box; }

        .page-wrapper {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          position: relative;
          overflow: hidden;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        .floating-shapes { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
        .shape { position: absolute; border-radius: 50%; background: rgba(255, 255, 255, 0.1); animation: float 6s ease-in-out infinite; }
        .shape-1 { width: 80px; height: 80px; top: 10%; left: 10%; animation-delay: 0s; }
        .shape-2 { width: 120px; height: 120px; top: 70%; left: 80%; animation-delay: 2s; }
        .shape-3 { width: 60px; height: 60px; top: 20%; left: 85%; animation-delay: 4s; }
        .shape-4 { width: 100px; height: 100px; top: 80%; left: 15%; animation-delay: 1s; }
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-20px); } }

        .card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          padding: 0;
          max-width: 700px;
          width: 100%;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          position: relative;
          z-index: 2;
          overflow: hidden;
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }

        .card-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 40px 30px;
          text-align: center;
          position: relative;
        }
        .card-header::after {
            content: '';
            position: absolute;
            bottom: -20px;
            left: 0;
            right: 0;
            height: 40px;
            background: #fff;
            border-radius: 50% 50% 0 0 / 100% 100% 0 0;
            transform: scaleX(1.5);
        }

        .icon-wrapper {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 64px;
          height: 64px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 20px;
          margin-bottom: 16px;
          backdrop-filter: blur(5px);
          box-shadow: 0 8px 16px rgba(0,0,0,0.1);
        }

        .card-title { font-size: 28px; font-weight: 800; margin: 0 0 8px 0; letter-spacing: -0.5px; }
        .card-subtitle { font-size: 15px; opacity: 0.9; margin: 0; font-weight: 400; }

        .form-container { padding: 40px; }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
        .form-group { display: flex; flex-direction: column; }
        .form-group.full-width { grid-column: 1 / -1; }

        label {
          display: flex; align-items: center; font-weight: 600; margin-bottom: 8px; font-size: 14px; color: #4a5568; gap: 6px;
        }
        .label-icon { font-size: 16px; }

        .form-control {
          width: 100%;
          padding: 12px 16px;
          font-size: 15px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          transition: all 0.2s ease;
          outline: none;
          background: #f8fafc;
          color: #2d3748;
        }
        .form-control:focus {
          border-color: #667eea;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
        }
        .select-control {
            appearance: none;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
            background-repeat: no-repeat;
            background-position: right 12px center;
            background-size: 16px;
        }

        .checkbox-group { margin-bottom: 30px; display: flex; justify-content: center; }
        .checkbox-label { display: flex; align-items: center; gap: 10px; cursor: pointer; font-size: 15px; color: #4a5568; user-select: none; }
        .checkbox-input { display: none; }
        .checkbox-custom {
          width: 22px; height: 22px;
          border: 2px solid #cbd5e0;
          border-radius: 6px;
          position: relative;
          transition: all 0.2s;
          background: #fff;
        }
        .checkbox-input:checked + .checkbox-custom {
          background: #667eea;
          border-color: #667eea;
        }
        .checkbox-input:checked + .checkbox-custom::after {
          content: '✓'; position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%); color: white; font-size: 14px; font-weight: bold;
        }

        .btn-submit {
          width: 100%;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          padding: 16px;
          font-size: 16px; font-weight: 700;
          color: white;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none; border-radius: 12px;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
          box-shadow: 0 4px 6px -1px rgba(102, 126, 234, 0.4);
        }
        .btn-submit:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(102, 126, 234, 0.5); }
        .btn-submit:disabled { opacity: 0.7; cursor: not-allowed; }
        .button-spinner {
          width: 20px; height: 20px;
          border: 2px solid rgba(255,255,255,0.3); border-top: 2px solid #fff;
          border-radius: 50%; animation: spin 1s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .login-link-container { text-align: center; margin-top: 24px; }
        .login-text { color: #718096; font-size: 15px; }
        .login-link { color: #667eea; text-decoration: none; font-weight: 600; margin-left: 5px; }
        .login-link:hover { text-decoration: underline; color: #5a67d8; }

        @media (max-width: 768px) {
          .form-grid { grid-template-columns: 1fr; gap: 16px; }
          .card-header { padding: 30px 20px; }
          .form-container { padding: 30px 20px; }
        }
      `}</style>
    </div>
  )
}