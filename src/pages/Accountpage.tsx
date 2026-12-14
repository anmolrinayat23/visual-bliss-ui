import React, { useState, useEffect } from 'react';
import { CalendarPlus, KeyRound, LifeBuoy, LockKeyhole, LogOut, Mail, Pencil, Phone, Save, ShieldCheck, UserRound, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Accountpage.css';

interface UserData {
  name: string;
  email: string;
  phone: string;
  avatar: string;
}

const AccountPage = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [userData, setUserData] = useState<UserData | null>(null);
  
  const [formData, setFormData] = useState<UserData>({
    name: '',
    email: '',
    phone: '',
    avatar: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // API instance creator
  const createApi = () => {
    const token = localStorage.getItem("token");
    return axios.create({
      baseURL: import.meta.env.VITE_API_URL,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    });
  };

 const fetchUserProfile = async () => {
  try {
    setIsLoading(true);

    const { data } = await createApi().get("/user/getprofile");

    console.log("PROFILE API RESPONSE →", data);

    const user = data.data; // ✅ FIX

     const DEFAULT_AVATAR = "/avtar.webp";

       setUserData({
      ...user,
      avatar: DEFAULT_AVATAR, 
    });

    setUserData(user);
    setFormData({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
     avatar: DEFAULT_AVATAR,
    });

  } catch (error: any) {
    console.error("Error fetching profile:", error.response?.data || error);

    if (error.response?.status === 401) {
      handleLogout();
    } else {
      alert(error.response?.data?.message || "Failed to fetch profile data");
    }

  } finally {
    setIsLoading(false);
  }
};

  // Update profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email) {
      alert("Name and email are required");
      return;
    }

    try {
      setIsLoading(true);

      const { data } = await createApi().put("/user/updateprofile", {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      });

      setUserData((prev) => ({ ...prev!, ...formData }));
      setIsEditing(false);

      alert(data.message || "Profile updated successfully!");
    } catch (error: any) {
      console.error("Error updating profile:", error.response?.data || error);
      alert(error.response?.data?.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };



  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("New passwords don't match!");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      alert("Password must be at least 6 characters long");
      return;
    }

    try {
      setIsLoading(true);

      const { data } = await createApi().put("/user/updatepassword", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      alert(data.message || "Password updated successfully!");
    } catch (error: any) {
      console.error("Error updating password:", error.response?.data || error);
      alert(error.response?.data?.message || "Failed to update password");
    } finally {
      setIsLoading(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await createApi().post("/user/logout");
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      localStorage.removeItem("token");
      navigate("/");
    }
  };

  const handleCancelEdit = () => {
    if (userData) {
      setFormData(userData);
    }
    setIsEditing(false);
  };

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      navigate('/auth');
    } else {
      fetchUserProfile();
    }
  }, [navigate]);

  const completionFields = userData ? [userData.name, userData.email, userData.phone] : [];
  const profileCompletion = Math.round((completionFields.filter((value) => Boolean(value?.trim())).length / 3) * 100);
  const initials = userData?.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "EM";

  if (!userData && isLoading) {
    return (
      <div className="account-state">
        <span className="account-spinner" aria-hidden="true" />
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="account-state">
        <div className="account-state-icon"><UserRound aria-hidden="true" /></div>
        <h1>We couldn’t load your profile</h1>
        <p>Please sign in again to open your student account.</p>
        <Link className="account-button account-button-primary" to="/Auth">Go to login</Link>
      </div>
    );
  }

  return (
    <div className="account-dashboard">
      <aside className="account-sidebar" aria-label="Student account navigation">
        <Link to="/" className="account-brand">
          <img src="/home-design/logo.png" alt="" />
          <span><b>Educate Me</b><small>Student account</small></span>
        </Link>

        <span className="account-nav-label">ACCOUNT</span>
        <nav className="account-sidebar-nav">
          <button
            type="button"
            className={`account-nav-item${activeTab === 'profile' ? ' active' : ''}`}
            aria-current={activeTab === 'profile' ? 'page' : undefined}
            onClick={() => setActiveTab('profile')}
          >
            <UserRound aria-hidden="true" /><span>My profile</span>
          </button>
          <button
            type="button"
            className={`account-nav-item${activeTab === 'security' ? ' active' : ''}`}
            aria-current={activeTab === 'security' ? 'page' : undefined}
            onClick={() => setActiveTab('security')}
          >
            <ShieldCheck aria-hidden="true" /><span>Security</span>
          </button>
        </nav>

        <div className="account-sidebar-footer">
          <a href="tel:+917974163158" className="account-nav-item">
            <LifeBuoy aria-hidden="true" /><span>Help &amp; support</span>
          </a>
          <button type="button" className="account-nav-item account-logout" onClick={handleLogout}>
            <LogOut aria-hidden="true" /><span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="account-main">
        <header className="account-topbar">
          <div className="account-page-heading">
            <span>STUDENT PORTAL</span>
            <h1>{activeTab === 'profile' ? 'My Profile' : 'Password & security'}</h1>
            <p>{activeTab === 'profile' ? 'Keep your details up to date for faster support.' : 'Manage your account password securely.'}</p>
          </div>
          <div className="account-top-actions">
            <Link to="/session" className="account-button account-button-primary">
              <CalendarPlus aria-hidden="true" />Book a session
            </Link>
            <div className="account-user-chip">
              <span className="account-chip-avatar" aria-hidden="true">{initials}</span>
              <span><b>{userData.name || 'Student'}</b><small>Student</small></span>
            </div>
            <button type="button" className="account-mobile-logout" onClick={handleLogout} aria-label="Log out">
              <LogOut aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="account-content">
          {activeTab === 'profile' ? (
            <>
              <section className="account-profile-summary" aria-label="Profile overview">
                <div className="account-identity">
                  <div className="account-avatar" aria-hidden="true">
                    {userData.avatar ? <img src={userData.avatar} alt="" onError={(event) => { event.currentTarget.style.display = 'none'; }} /> : initials}
                    <span className="account-avatar-status" />
                  </div>
                  <div className="account-identity-copy">
                    <h2>{userData.name || 'Student'}</h2>
                    <p><Mail aria-hidden="true" />{userData.email}</p>
                    {userData.phone && <p><Phone aria-hidden="true" />{userData.phone}</p>}
                    <span className="account-student-badge"><span />Student account</span>
                  </div>
                </div>
                <div className="account-completion">
                  <div><b>Profile completeness</b><strong>{profileCompletion}%</strong></div>
                  <div className="account-progress" role="progressbar" aria-valuenow={profileCompletion} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completeness">
                    <span style={{ width: `${profileCompletion}%` }} />
                  </div>
                  <p>{profileCompletion === 100 ? 'Your contact details are up to date.' : 'Add your name, email and phone number to complete your profile.'}</p>
                </div>
              </section>

              <form className="account-card" onSubmit={handleSaveProfile}>
                <div className="account-card-header">
                  <div className="account-card-title">
                    <span className="account-title-icon"><UserRound aria-hidden="true" /></span>
                    <div><h2>Personal details</h2><p>How we contact you about sessions and applications</p></div>
                  </div>
                  {!isEditing ? (
                    <button type="button" className="account-button account-button-secondary" onClick={() => setIsEditing(true)}>
                      <Pencil aria-hidden="true" />Edit
                    </button>
                  ) : (
                    <div className="account-form-actions">
                      <button type="button" className="account-button account-button-secondary" onClick={handleCancelEdit}>
                        <X aria-hidden="true" />Cancel
                      </button>
                      <button type="submit" className="account-button account-button-primary" disabled={isLoading}>
                        <Save aria-hidden="true" />{isLoading ? 'Saving…' : 'Save changes'}
                      </button>
                    </div>
                  )}
                </div>
                <div className="account-card-body">
                  <div className="account-fields">
                    <div className="account-field">
                      <label htmlFor="account-name">Full name <em>*</em></label>
                      <div className="account-input-wrap"><UserRound aria-hidden="true" />
                        <input id="account-name" autoComplete="name" value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} disabled={!isEditing} required />
                      </div>
                    </div>
                    <div className="account-field">
                      <label htmlFor="account-email">Email address <em>*</em></label>
                      <div className="account-input-wrap"><Mail aria-hidden="true" />
                        <input id="account-email" type="email" autoComplete="email" value={formData.email} readOnly aria-readonly="true" />
                      </div>
                    </div>
                    <div className="account-field">
                      <label htmlFor="account-phone">Phone number</label>
                      <div className="account-input-wrap"><Phone aria-hidden="true" />
                        <input id="account-phone" type="tel" autoComplete="tel" value={formData.phone} onChange={(event) => setFormData({ ...formData, phone: event.target.value })} disabled={!isEditing} />
                      </div>
                    </div>
                  </div>
                  {isEditing && <p className="account-edit-note">Your email address is read-only. You can update your name and phone number here.</p>}
                </div>
              </form>
            </>
          ) : (
            <form className="account-card account-security-card" onSubmit={handlePasswordChange}>
              <div className="account-card-header">
                <div className="account-card-title">
                  <span className="account-title-icon"><KeyRound aria-hidden="true" /></span>
                  <div><h2>Change password</h2><p>Choose a password with at least 6 characters</p></div>
                </div>
              </div>
              <div className="account-card-body">
                <div className="account-password-fields">
                  <div className="account-field">
                    <label htmlFor="currentPassword">Current password <em>*</em></label>
                    <div className="account-input-wrap"><LockKeyhole aria-hidden="true" />
                      <input id="currentPassword" type="password" autoComplete="current-password" value={passwordData.currentPassword} onChange={(event) => setPasswordData({ ...passwordData, currentPassword: event.target.value })} required />
                    </div>
                  </div>
                  <div className="account-field">
                    <label htmlFor="newPassword">New password <em>*</em></label>
                    <div className="account-input-wrap"><LockKeyhole aria-hidden="true" />
                      <input id="newPassword" type="password" autoComplete="new-password" value={passwordData.newPassword} onChange={(event) => setPasswordData({ ...passwordData, newPassword: event.target.value })} minLength={6} required />
                    </div>
                  </div>
                  <div className="account-field">
                    <label htmlFor="confirmPassword">Confirm new password <em>*</em></label>
                    <div className="account-input-wrap"><LockKeyhole aria-hidden="true" />
                      <input id="confirmPassword" type="password" autoComplete="new-password" value={passwordData.confirmPassword} onChange={(event) => setPasswordData({ ...passwordData, confirmPassword: event.target.value })} minLength={6} required />
                    </div>
                  </div>
                </div>
                <button type="submit" className="account-button account-button-primary account-update-password" disabled={isLoading}>
                  <Save aria-hidden="true" />{isLoading ? 'Updating…' : 'Update password'}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );

};

export default AccountPage;
