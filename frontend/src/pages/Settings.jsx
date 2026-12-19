import { api, logout } from '../services/api'
import { useEffect } from 'react'

import { useState } from 'react'
import { useTheme } from '../context/ThemeContext'

import {
  Settings as SettingsIcon,
  Bell,
  ShieldCheck,
  Palette,
  Sun,
  Moon,
  Monitor,
  Eye,
  EyeOff,
  LockKeyhole,
  Save,
  RotateCcw,
  Trash2,
  AlertTriangle,
  CheckCircle,
  X
} from 'lucide-react'


const defaultSettings = {
  emailNotifications: true,
  studyReminders: true,
  productUpdates: false,
  aiRecommendations: true,
  profileVisibility: false,
  learningActivity: true
}


const emptyPasswords = {
  current: '',
  newPassword: '',
  confirm: ''
}


function Settings() {

  // Global Theme Context

  const { theme, setTheme } = useTheme()


  // Local Settings State

  const [settings, setSettings] = useState(defaultSettings)
  useEffect(()=>{api('/api/learning').then(rows=>{const saved=rows.find(x=>x.kind==='preferences' && x.payload.settings);if(saved)setSettings({...defaultSettings,...saved.payload.settings})}).catch(()=>{})},[])
  const [passwords, setPasswords] = useState(emptyPasswords)
  const [visiblePasswords, setVisiblePasswords] = useState({})
  const [message, setMessage] = useState('')
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [deleteConfirmation, setDeleteConfirmation] = useState('')


  // Notification Preferences

  const notificationOptions = [
    {
      key: 'emailNotifications',
      title: 'Email Notifications',
      description: 'Receive important account updates.'
    },
    {
      key: 'studyReminders',
      title: 'Study Reminders',
      description: 'Receive reminders about your learning goals.'
    },
    {
      key: 'productUpdates',
      title: 'Product Updates',
      description: 'Receive announcements about new features.'
    },
    {
      key: 'aiRecommendations',
      title: 'AI Recommendations',
      description: 'Receive personalized learning suggestions.'
    }
  ]


  // Privacy Preferences

  const privacyOptions = [
    {
      key: 'profileVisibility',
      title: 'Public Profile',
      description: 'Allow other students to view your public profile.'
    },
    {
      key: 'learningActivity',
      title: 'Learning Activity',
      description: 'Allow learning activity to be used for personalization.'
    }
  ]


  // Toggle Settings

  const toggleSetting = (key) => {

    setSettings(previous => ({
      ...previous,
      [key]: !previous[key]
    }))

    setMessage('')

  }


  // Save Settings

  const saveSettings = async () => {

    try {await api('/api/learning/preferences',{settings});setMessage('Preferences saved.')}catch(e){setMessage(e.message)}

  }


  // Reset Settings

  const resetSettings = () => {

    setSettings({ ...defaultSettings })

    setTheme('Light')

    setMessage('Default settings restored.')

  }


  // Password Input

  const handlePasswordChange = (e) => {

    const { name, value } = e.target

    setPasswords(previous => ({
      ...previous,
      [name]: value
    }))

  }


  // Password Visibility

  const togglePasswordVisibility = (key) => {

    setVisiblePasswords(previous => ({
      ...previous,
      [key]: !previous[key]
    }))

  }


  // Password Validation

  const updatePassword = async (e) => {

    e.preventDefault()

    if (!passwords.current) {

      setMessage('Enter your current password.')
      return

    }

    if (passwords.newPassword.length < 8) {

      setMessage(
        'New password must contain at least 8 characters.'
      )

      return

    }

    if (passwords.newPassword !== passwords.confirm) {

      setMessage('New passwords do not match.')
      return

    }

    if (passwords.current === passwords.newPassword) {

      setMessage(
        'New password must be different from the current password.'
      )

      return

    }

    try {await api('/api/auth/password',{current_password:passwords.current,new_password:passwords.newPassword});}catch(e){setMessage(e.message);return;}
    setPasswords({ ...emptyPasswords })
    setVisiblePasswords({})

    setMessage(
      'Password changed successfully.'
    )

  }


  // Account Deletion Preview

  const deleteAccount = async () => {
    if (deleteConfirmation !== 'DELETE') return
    const password = window.prompt('Enter your current password to permanently delete your account:')
    if (!password) return
    try { await api('/api/auth/delete', {password}); logout(); window.location.assign('/login') }
    catch (e) { setShowDeleteDialog(false); setMessage(e.message) }
  }

  // Reusable Toggle Component

  const renderToggle = (item) => (

    <div
      key={item.key}
      className="flex items-center justify-between gap-4 py-4 border-b border-gray-100 last:border-0"
    >

      <div>

        <h3 className="font-semibold text-gray-800">
          {item.title}
        </h3>

        <p className="text-sm text-gray-500 mt-1">
          {item.description}
        </p>

      </div>

      <button
        type="button"
        role="switch"
        aria-label={item.title}
        aria-checked={settings[item.key]}
        onClick={() => toggleSetting(item.key)}
        className={`relative w-12 h-7 rounded-full shrink-0 transition-colors cursor-pointer ${
          settings[item.key]
            ? 'bg-indigo-600'
            : 'bg-gray-300 dark:bg-slate-600'
        }`}
      >

        <span
          className={`absolute top-1 left-1 w-5 h-5 bg-white dark:bg-slate-100 rounded-full shadow transition-transform ${
            settings[item.key]
              ? 'translate-x-5'
              : 'translate-x-0'
          }`}
        />

      </button>

    </div>

  )


  return (

    <div className="space-y-8">


      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-bold text-gray-900">
          Settings
        </h1>

        <p className="text-gray-500 mt-2">
          Manage your account, preferences and security.
        </p>

      </div>


      {/* Welcome Banner */}

      <section className="bg-linear-to-r from-indigo-600 to-violet-700 rounded-2xl p-8 text-white">

        <div className="flex items-center gap-5">

          <div className="bg-white/20 rounded-2xl p-4">

            <SettingsIcon size={40} />

          </div>

          <div>

            <h2 className="text-2xl font-bold">
              Account Settings
            </h2>

            <p className="text-indigo-100 mt-2">
              Customize your Anbitra AI experience.
            </p>

          </div>

        </div>

      </section>


      {/* Preview Notice */}

      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">

        <AlertTriangle
          size={20}
          className="text-amber-600 shrink-0"
        />

        <p className="text-sm text-amber-800">

          Theme preferences are saved automatically.
          Account security, notifications and other preferences
          require backend integration.

        </p>

      </div>


      {/* Status Message */}

      {message && (

        <div
          role="status"
          className="flex items-start gap-3 bg-indigo-50 border border-indigo-200 rounded-xl p-4"
        >

          <span className="flex-1 text-sm text-indigo-700">

            {message}

          </span>

          <button
            onClick={() => setMessage('')}
            aria-label="Dismiss message"
            className="text-indigo-600 cursor-pointer"
          >

            <X size={18} />

          </button>

        </div>

      )}


      {/* Notification Settings */}

      <section className="bg-white border border-gray-200 rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-4">

          <div className="bg-indigo-100 text-indigo-600 rounded-xl p-3">

            <Bell size={25} />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Notifications
            </h2>

            <p className="text-sm text-gray-500">
              Manage your notification preferences
            </p>

          </div>

        </div>

        {notificationOptions.map(renderToggle)}

      </section>


      {/* Appearance Settings */}

      <section className="bg-white border border-gray-200 rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <div className="bg-indigo-100 text-indigo-600 rounded-xl p-3">

            <Palette size={25} />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Appearance
            </h2>

            <p className="text-sm text-gray-500">
              Choose your preferred application theme
            </p>

          </div>

        </div>


        {/* Theme Selection */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          {[
            {
              name: 'Light',
              icon: Sun,
              description: 'Use light appearance'
            },
            {
              name: 'Dark',
              icon: Moon,
              description: 'Use dark appearance'
            },
            {
              name: 'System',
              icon: Monitor,
              description: 'Follow system appearance'
            }
          ].map(item => {

            const Icon = item.icon

            return (

              <button
                key={item.name}
                type="button"
                aria-pressed={theme === item.name}
                onClick={() => {

                  setTheme(item.name)

                  setMessage(
                    `${item.name} theme applied successfully.`
                  )

                }}
                className={`border rounded-2xl p-6 flex flex-col items-center gap-3 cursor-pointer transition-colors ${
                  theme === item.name
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-600'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >

                <Icon size={32} />

                <span className="font-semibold">

                  {item.name}

                </span>

                <span className="text-xs text-gray-500 text-center">

                  {item.description}

                </span>

                {theme === item.name && (

                  <CheckCircle size={18} />

                )}

              </button>

            )

          })}

        </div>


        {/* Active Theme Status */}

        <div className="flex items-center gap-2 mt-5 text-sm">

          <CheckCircle
            size={17}
            className="text-green-600"
          />

          <span className="text-gray-600">

            Current theme:

          </span>

          <span className="font-semibold text-indigo-600">

            {theme}

          </span>

        </div>

        <p className="text-xs text-gray-500 mt-3">

          Your theme preference is automatically saved and
          remembered after refreshing the application.

        </p>

      </section>


      {/* Privacy Settings */}

      <section className="bg-white border border-gray-200 rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-4">

          <div className="bg-indigo-100 text-indigo-600 rounded-xl p-3">

            <ShieldCheck size={25} />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Privacy
            </h2>

            <p className="text-sm text-gray-500">
              Control your privacy preferences
            </p>

          </div>

        </div>

        {privacyOptions.map(renderToggle)}

      </section>


      {/* Save and Reset Settings */}

      <div className="flex flex-wrap justify-end gap-3">

        <button
          onClick={resetSettings}
          className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-5 py-3 cursor-pointer hover:bg-gray-50"
        >

          <RotateCcw size={18} />

          Reset Defaults

        </button>

        <button
          onClick={saveSettings}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-3 font-semibold cursor-pointer"
        >

          <Save size={18} />

          Save Settings

        </button>

      </div>


      {/* Security Settings */}

      <section className="bg-white border border-gray-200 rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <div className="bg-indigo-100 text-indigo-600 rounded-xl p-3">

            <LockKeyhole size={25} />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Change Password
            </h2>

            <p className="text-sm text-gray-500">
              Manage your account security
            </p>

          </div>

        </div>


        {/* Password Form */}

        <form
          onSubmit={updatePassword}
          className="space-y-5 max-w-2xl"
        >

          {[
            {
              key: 'current',
              label: 'Current Password',
              autoComplete: 'current-password'
            },
            {
              key: 'newPassword',
              label: 'New Password',
              autoComplete: 'new-password'
            },
            {
              key: 'confirm',
              label: 'Confirm New Password',
              autoComplete: 'new-password'
            }
          ].map(field => (

            <div key={field.key}>

              <label
                htmlFor={field.key}
                className="block text-sm font-semibold mb-2"
              >

                {field.label}

              </label>

              <div className="relative">

                <input
                  id={field.key}
                  name={field.key}
                  type={
                    visiblePasswords[field.key]
                      ? 'text'
                      : 'password'
                  }
                  value={passwords[field.key]}
                  onChange={handlePasswordChange}
                  autoComplete={field.autoComplete}
                  placeholder={field.label}
                  required
                  className="w-full border border-gray-200 rounded-xl p-4 pr-12 outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <button
                  type="button"
                  aria-label={
                    visiblePasswords[field.key]
                      ? 'Hide password'
                      : 'Show password'
                  }
                  onClick={() =>
                    togglePasswordVisibility(field.key)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer"
                >

                  {visiblePasswords[field.key]
                    ? <EyeOff size={20} />
                    : <Eye size={20} />}

                </button>

              </div>

            </div>

          ))}

          <p className="text-xs text-gray-500">

            New password must contain at least 8 characters.
            Use dummy passwords while testing.

          </p>

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-3 font-semibold cursor-pointer"
          >

            Update Password

          </button>

        </form>

      </section>


      {/* Danger Zone */}

      <section className="bg-white border border-red-200 rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-5">

          <div className="bg-red-100 text-red-600 rounded-xl p-3">

            <AlertTriangle size={25} />

          </div>

          <div>

            <h2 className="text-xl font-bold text-red-600">
              Danger Zone
            </h2>

            <p className="text-sm text-gray-500">
              Account deletion settings
            </p>

          </div>

        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <h3 className="font-semibold">
              Delete Account
            </h3>

            <p className="text-sm text-gray-500 mt-1">

              Permanently delete your account and associated
              learning data.

            </p>

          </div>

          <button
            onClick={() => {

              setDeleteConfirmation('')
              setShowDeleteDialog(true)

            }}
            className="flex items-center gap-2 border border-red-500 text-red-600 hover:bg-red-50 rounded-xl px-5 py-3 cursor-pointer"
          >

            <Trash2 size={18} />

            Delete Account

          </button>

        </div>

      </section>


      {/* Delete Confirmation Dialog */}

      {showDeleteDialog && (

        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
          >

            <AlertTriangle
              size={45}
              className="text-red-600 mx-auto mb-4"
            />

            <h2
              id="delete-title"
              className="text-xl font-bold text-center"
            >

              Delete Your Account?

            </h2>

            <p className="text-sm text-gray-500 text-center mt-3">

              In the production application, this action will
              permanently remove your account and associated data.

            </p>

            <p className="text-sm font-semibold mt-6 mb-2">

              Type DELETE to confirm

            </p>

            <input
              type="text"
              aria-label="Type DELETE to confirm"
              value={deleteConfirmation}
              onChange={(e) =>
                setDeleteConfirmation(e.target.value)
              }
              placeholder="DELETE"
              className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-red-500"
            />

            <div className="flex gap-3 mt-6">

              <button
                onClick={() => {

                  setShowDeleteDialog(false)
                  setDeleteConfirmation('')

                }}
                className="flex-1 border border-gray-200 rounded-xl py-3 cursor-pointer"
              >

                Cancel

              </button>

              <button
                disabled={deleteConfirmation !== 'DELETE'}
                onClick={deleteAccount}
                className="flex-1 bg-red-600 text-white rounded-xl py-3 font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >

                Confirm Delete

              </button>

            </div>

            <p className="text-xs text-gray-500 text-center mt-4">

              This permanently deletes your account and associated learning data.

            </p>

          </section>

        </div>

      )}

    </div>

  )

}

export default Settings
