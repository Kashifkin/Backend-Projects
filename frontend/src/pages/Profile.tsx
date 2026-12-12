
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../state/AuthContext'
import { api, errorMessage } from '../api/client'
import {
  ShieldCheck,
  Camera,
  Upload,
  LoaderCircle,
  UserRound,
  Mail,
  AtSign,
  Shield,
  CheckCircle2,
  Pencil,
  Save,
  X,
} from 'lucide-react'
import './Profile.css'

type ProfileData = {
  id?: number
  username: string
  first_name: string
  last_name: string
  email: string
  role: string
  is_active: boolean
  profile_picture: string | null
}

function getImageUrl(path: string | null | undefined): string | null {
  if (!path) return null

  if (/^https?:\/\//i.test(path)) return path

  const baseURL = String(
    api.defaults.baseURL || 'http://127.0.0.1:8000/api'
  )
  const serverURL = baseURL.replace(/\/api\/?$/, '').replace(/\/$/, '')

  return `${serverURL}/${path.replace(/^\//, '')}`
}

export default function ProfilePage() {
  const { user } = useAuth()
  const fileInput = useRef<HTMLInputElement>(null)

  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
  })

  useEffect(() => {
    let active = true

    api.get<ProfileData>('/me/')
      .then(({ data }) => {
        if (!active) return

        setProfile(data)
        setForm({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          email: data.email || '',
        })
      })
      .catch((err: unknown) => {
        if (active) setError(errorMessage(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!selectedFile) {
      setPreview(null)
      return
    }

    const objectUrl = URL.createObjectURL(selectedFile)
    setPreview(objectUrl)

    return () => URL.revokeObjectURL(objectUrl)
  }, [selectedFile])

  if (!user) return null

  const currentUser = profile ?? {
    username: user.username,
    first_name: user.first_name || '',
    last_name: user.last_name || '',
    email: user.email || '',
    role: user.role,
    is_active: user.is_active,
    profile_picture: null,
  }

  const fullName =
    [currentUser.first_name, currentUser.last_name]
      .filter(Boolean)
      .join(' ') || currentUser.username

  const pictureUrl = preview || getImageUrl(currentUser.profile_picture)

  const initials =
    fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'U'

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]
    setMessage('')
    setError('')

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Please choose an image smaller than 5 MB.')
      event.target.value = ''
      return
    }

    setSelectedFile(file)
  }

  async function handleUpload() {
    if (!selectedFile) {
      setError('Please choose a picture first.')
      return
    }

    setUploading(true)
    setError('')
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('profile_picture', selectedFile)

      const { data } = await api.patch<ProfileData>(
        '/me/',
        formData,
        { headers: { 'Content-Type': undefined } }
      )

      setProfile(data)
      setSelectedFile(null)
      setMessage('Your profile picture has been updated.')

      if (fileInput.current) fileInput.current.value = ''
    } catch (err: unknown) {
      setError(errorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  async function handleSaveProfile(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const { data } = await api.patch<ProfileData>('/me/', {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
      })

      setProfile(data)
      setForm({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        email: data.email || '',
      })
      setEditing(false)
      setMessage('Your account details have been updated.')
    } catch (err: unknown) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  function cancelEditing() {
    setForm({
      first_name: currentUser.first_name || '',
      last_name: currentUser.last_name || '',
      email: currentUser.email || '',
    })
    setEditing(false)
    setError('')
  }

  return (
    <div className="page-stack profile-page">
      <div className="page-heading profile-page-heading">
        <div>
          <div className="eyebrow">My Account</div>
          <h2>My Profile</h2>
          <p>Manage your personal information and account settings.</p>
        </div>
      </div>

      <section className="profile-hero">
        <div className="profile-hero-main">
          <div className="profile-hero-avatar">
            {pictureUrl ? (
              <img src={pictureUrl} alt={`${fullName}'s profile`} />
            ) : (
              <span>{initials}</span>
            )}
            <button
              type="button"
              className="profile-camera-button"
              aria-label="Choose profile picture"
              onClick={() => fileInput.current?.click()}
              disabled={loading || uploading}
            >
              <Camera size={17} />
            </button>
          </div>

          <div className="profile-hero-copy">
            <span className="profile-overline">PERSONAL ACCOUNT</span>
            <h3>{fullName}</h3>
            <p className="profile-username">@{currentUser.username}</p>
            <div className="profile-badges">
              <span className="profile-role-badge">
                <ShieldCheck size={15} />
                {currentUser.role}
              </span>
              <span
                className={`profile-status-badge ${
                  currentUser.is_active ? 'is-active' : 'is-inactive'
                }`}
              >
                <span className="profile-status-dot" />
                {currentUser.is_active ? 'Active account' : 'Inactive account'}
              </span>
            </div>
          </div>
        </div>

        <div className="profile-hero-actions">
          <button
            type="button"
            className="profile-btn profile-btn-secondary"
            onClick={() => fileInput.current?.click()}
            disabled={loading || uploading}
          >
            <Camera size={17} />
            Choose picture
          </button>

          <button
            type="button"
            className="profile-btn profile-btn-primary"
            onClick={handleUpload}
            disabled={!selectedFile || uploading || loading}
          >
            {uploading ? (
              <LoaderCircle size={17} className="profile-spin" />
            ) : (
              <Upload size={17} />
            )}
            {uploading ? 'Uploading...' : 'Save picture'}
          </button>

          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            hidden
          />
        </div>
        <p className="profile-picture-hint">
        Profile picture: use an image smaller than 5 MB for the best experience.
      </p>
      </section>

      {selectedFile && (
        <div className="profile-file-notice">
          <Camera size={17} />
          <span>New picture selected: {selectedFile.name}</span>
          <button
            type="button"
            onClick={() => {
              setSelectedFile(null)
              if (fileInput.current) fileInput.current.value = ''
            }}
          >
            <X size={16} />
            Cancel
          </button>
        </div>
      )}

      <div className="profile-feedback" aria-live="polite">
        {message && (
          <div className="profile-message profile-message-success">
            <CheckCircle2 size={18} />
            <span>{message}</span>
          </div>
        )}
        {error && (
          <div className="profile-message profile-message-error">
            <Shield size={18} />
            <span>{error}</span>
          </div>
        )}
      </div>

      <section className="profile-details-card">
        <div className="profile-section-heading">
          <div className="profile-section-icon">
            <UserRound size={20} />
          </div>
          <div>
            <h3>Personal information</h3>
            <p>Your name and contact details</p>
          </div>

          {!editing && (
            <button
              type="button"
              className="profile-btn profile-btn-secondary profile-edit-btn"
              onClick={() => {
                setEditing(true)
                setMessage('')
                setError('')
              }}
              disabled={loading}
            >
              <Pencil size={16} />
              Edit details
            </button>
          )}
        </div>

        {loading ? (
          <div className="profile-loading">
            <LoaderCircle size={22} className="profile-spin" />
            Loading your account details...
          </div>
        ) : editing ? (
          <form className="profile-edit-form" onSubmit={handleSaveProfile}>
            <label className="profile-field">
              <span>First name</span>
              <input
                type="text"
                autoComplete="given-name"
                value={form.first_name}
                onChange={(event) =>
                  setForm({ ...form, first_name: event.target.value })
                }
                placeholder="Enter your first name"
              />
            </label>

            <label className="profile-field">
              <span>Last name</span>
              <input
                type="text"
                autoComplete="family-name"
                value={form.last_name}
                onChange={(event) =>
                  setForm({ ...form, last_name: event.target.value })
                }
                placeholder="Enter your last name"
              />
            </label>

            <label className="profile-field profile-field-full">
              <span>Email address</span>
              <input
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
                placeholder="Enter your email address"
              />
            </label>

            <div className="profile-form-actions">
              <button
                type="button"
                className="profile-btn profile-btn-secondary"
                onClick={cancelEditing}
                disabled={saving}
              >
                <X size={17} />
                Cancel
              </button>
              <button
                type="submit"
                className="profile-btn profile-btn-primary"
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle size={17} className="profile-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-info-grid">
            <div className="profile-info-item">
              <span className="profile-info-icon"><UserRound size={18} /></span>
              <div>
                <span className="profile-info-label">First name</span>
                <strong>{currentUser.first_name || 'Not provided'}</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <span className="profile-info-icon"><UserRound size={18} /></span>
              <div>
                <span className="profile-info-label">Last name</span>
                <strong>{currentUser.last_name || 'Not provided'}</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <span className="profile-info-icon"><AtSign size={18} /></span>
              <div>
                <span className="profile-info-label">Username</span>
                <strong>{currentUser.username}</strong>
              </div>
            </div>

            <div className="profile-info-item">
              <span className="profile-info-icon"><Mail size={18} /></span>
              <div>
                <span className="profile-info-label">Email address</span>
                <strong>{currentUser.email || 'Not provided'}</strong>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="profile-details-card profile-account-card">
        <div className="profile-section-heading">
          <div className="profile-section-icon">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h3>Account overview</h3>
            <p>Your PeopleDesk access information</p>
          </div>
        </div>

        <div className="profile-info-grid profile-account-grid">
          <div className="profile-info-item">
            <span className="profile-info-icon"><ShieldCheck size={18} /></span>
            <div>
              <span className="profile-info-label">Account role</span>
              <strong>{currentUser.role}</strong>
            </div>
          </div>

          <div className="profile-info-item">
            <span className="profile-info-icon"><CheckCircle2 size={18} /></span>
            <div>
              <span className="profile-info-label">Account status</span>
              <strong>{currentUser.is_active ? 'Active' : 'Inactive'}</strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
