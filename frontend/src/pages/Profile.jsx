import { api } from '../services/api'
import { useEffect } from 'react'

import { useState, useRef } from 'react'

import {
  User,
  Camera,
  Mail,
  GraduationCap,
  BrainCircuit,
  BookOpen,
  Clock,
  CircleCheck,
  Pencil,
  Save,
  X,
  Target
} from 'lucide-react'


const initialProfile = {
  fullName: '',
  email: '',
  university: 'Shobhit University',
  degree: 'BCA',
  specialization: 'Artificial Intelligence & Machine Learning',
  careerGoal: 'AI/ML Engineer',
  skillLevel: 'Beginner',
  studyHours: '2',
  language: 'Hinglish',
  bio: 'Passionate about Python, Artificial Intelligence and Machine Learning.',
  photo: ''
}


function Profile() {

  const [profile, setProfile] = useState(initialProfile)
  const [draft, setDraft] = useState(initialProfile)
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(()=>{Promise.all([api('/api/auth/me'),api('/api/learning')]).then(([u,records])=>{const saved=records.find(x=>x.kind==='preferences' && x.payload.profile)?.payload.profile || {};const p={...initialProfile,...saved,fullName:u.full_name,email:u.email};setProfile(p);setDraft(p)}).catch(e=>setMessage(e.message))},[])
  const fileInputRef = useRef(null)

  const inputClass =
    'w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-600'


  // Update Form Fields

  const handleChange = (e) => {

    const { name, value } = e.target

    setDraft(previous => ({
      ...previous,
      [name]: value
    }))

  }


  // Start Editing

  const startEditing = () => {

    setDraft({ ...profile })
    setEditing(true)
    setMessage('')

  }


  // Cancel Editing

  const cancelEditing = () => {

    setDraft({ ...profile })
    setEditing(false)
    setMessage('')

  }


  // Save Profile

  const saveProfile = async (e) => {

    e.preventDefault()

    if (!draft.fullName.trim()) {

      setMessage('Full name is required.')
      return

    }

    try {await api('/api/auth/me',{full_name:draft.fullName},'PATCH');await api('/api/learning/preferences',{profile:{...draft,photo:""}});} catch(e){setMessage(e.message);return;}
    setProfile({
      ...draft,
      fullName: draft.fullName.trim()
    })

    setEditing(false)

    setMessage(
      'Profile saved successfully.'
    )

  }


  // Profile Photo Preview

  const handlePhoto = (e) => {

    const file = e.target.files[0]

    e.target.value = ''

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {

      setMessage('Please select a JPG, PNG or WEBP image.')
      return

    }

    if (file.size > 5 * 1024 * 1024) {

      setMessage('Image size must be less than or equal to 5 MB.')
      return

    }

    const reader = new FileReader()

    reader.onload = () => {

      setDraft(previous => ({
        ...previous,
        photo: reader.result
      }))

      setMessage('')

    }

    reader.onerror = () => {

      setMessage('Unable to read the selected image.')

    }

    reader.readAsDataURL(file)

  }


  const currentProfile = editing ? draft : profile

  const initials = currentProfile.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word[0])
    .join('')
    .toUpperCase()


  const personalFields = [
    {
      name: 'fullName',
      label: 'Full Name',
      type: 'text',
      icon: User
    },
    {
      name: 'email',
      label: 'Email Address',
      type: 'email',
      icon: Mail
    },
    {
      name: 'university',
      label: 'University',
      type: 'text',
      icon: GraduationCap
    },
    {
      name: 'degree',
      label: 'Degree',
      type: 'text',
      icon: GraduationCap
    },
    {
      name: 'specialization',
      label: 'Specialization',
      type: 'text',
      icon: BrainCircuit
    }
  ]


  const preferences = [
    {
      name: 'careerGoal',
      label: 'Career Goal',
      options: [
        'AI/ML Engineer',
        'Python Backend Developer',
        'Full Stack Developer',
        'Data Scientist',
        'Data Analyst'
      ]
    },
    {
      name: 'skillLevel',
      label: 'Skill Level',
      options: [
        'Beginner',
        'Intermediate',
        'Advanced'
      ]
    },
    {
      name: 'studyHours',
      label: 'Daily Study Target',
      options: ['1', '2', '3', '4', '5']
    },
    {
      name: 'language',
      label: 'Preferred Language',
      options: [
        'English',
        'Hindi',
        'Hinglish'
      ]
    }
  ]


  const stats = [
    {
      title: 'Enrolled Courses',
      value: '06',
      icon: BookOpen,
      color: 'text-indigo-600',
      background: 'bg-indigo-100'
    },
    {
      title: 'Completed Lessons',
      value: '56',
      icon: CircleCheck,
      color: 'text-green-600',
      background: 'bg-green-100'
    },
    {
      title: 'Study Hours',
      value: '48.5',
      icon: Clock,
      color: 'text-orange-600',
      background: 'bg-orange-100'
    }
  ]


  return (

    <div className="space-y-8">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            My Profile
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your personal information and learning preferences.
          </p>
        </div>

        {!editing && (

          <button
            onClick={startEditing}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 py-3 font-semibold cursor-pointer"
          >
            <Pencil size={18} />
            Edit Profile
          </button>

        )}

      </div>


      {/* Profile Banner */}

      <section className="bg-linear-to-r from-indigo-600 to-violet-700 rounded-2xl p-6 md:p-8 text-white">

        <div className="flex flex-col sm:flex-row items-center gap-6">

          <div className="relative shrink-0">

            {currentProfile.photo ? (

              <img
                src={currentProfile.photo}
                alt="Profile"
                className="w-28 h-28 rounded-full object-cover border-4 border-white"
              />

            ) : (

              <div className="w-28 h-28 rounded-full bg-white text-indigo-600 flex items-center justify-center text-4xl font-bold">
                {initials || 'ST'}
              </div>

            )}

            {editing && (

              <button
                type="button"
                aria-label="Change profile photo"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 bg-white text-indigo-600 rounded-full p-3 shadow-lg cursor-pointer"
              >
                <Camera size={20} />
              </button>

            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhoto}
              className="hidden"
            />

          </div>

          <div className="text-center sm:text-left flex-1 min-w-0">

            <h2 className="text-3xl font-bold wrap-break-word">
              {currentProfile.fullName}
            </h2>

            <p className="text-indigo-100 mt-2">
              {currentProfile.degree} · {currentProfile.specialization}
            </p>

            <p className="text-indigo-100 text-sm mt-2">
              {currentProfile.university}
            </p>

            <span className="inline-block bg-white/20 rounded-full px-4 py-1 text-sm mt-4">
              Student Account
            </span>

          </div>

        </div>

      </section>


      {/* Status Message */}

      {message && (

        <div
          role="status"
          className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-center justify-between gap-3"
        >

          <p className="text-indigo-700 text-sm">
            {message}
          </p>

          <button
            onClick={() => setMessage('')}
            aria-label="Dismiss message"
            className="text-indigo-600 cursor-pointer"
          >
            <X size={18} />
          </button>

        </div>

      )}


      {/* Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        {stats.map(stat => {

          const Icon = stat.icon

          return (

            <article
              key={stat.title}
              className="bg-white border border-gray-200 rounded-2xl p-5"
            >

              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.background} ${stat.color}`}>
                <Icon size={25} />
              </div>

              <p className="text-sm text-gray-500 mt-4">
                {stat.title}
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {stat.value}
              </h2>

            </article>

          )

        })}

      </div>


      {/* Profile Form */}

      <form onSubmit={saveProfile} className="space-y-6">


        {/* Personal Information */}

        <section className="bg-white border border-gray-200 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">

            <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">
              <User size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Personal Information
              </h2>

              <p className="text-sm text-gray-500">
                Your account and education details
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {personalFields.map(field => {

              const Icon = field.icon

              return (

                <div key={field.name}>

                  <label
                    htmlFor={field.name}
                    className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2"
                  >
                    <Icon size={16} />
                    {field.label}
                  </label>

                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    value={currentProfile[field.name]}
                    onChange={handleChange}
                    disabled={!editing}
                    required={
                      field.name === 'fullName' ||
                      field.name === 'email'
                    }
                    className={inputClass}
                  />

                </div>

              )

            })}

          </div>


          {/* Biography */}

          <div className="mt-5">

            <label
              htmlFor="bio"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              About Me
            </label>

            <textarea
              id="bio"
              name="bio"
              rows={4}
              maxLength={500}
              value={currentProfile.bio}
              onChange={handleChange}
              disabled={!editing}
              className={`${inputClass} resize-none`}
            />

            <p className="text-xs text-gray-400 text-right mt-1">
              {currentProfile.bio.length}/500
            </p>

          </div>


          {editing && draft.photo && (

            <button
              type="button"
              onClick={() => setDraft(previous => ({
                ...previous,
                photo: ''
              }))}
              className="text-sm text-red-600 mt-4 cursor-pointer"
            >
              Remove Profile Photo
            </button>

          )}

        </section>


        {/* Learning Preferences */}

        <section className="bg-white border border-gray-200 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">

            <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">
              <BrainCircuit size={26} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Learning Preferences
              </h2>

              <p className="text-sm text-gray-500">
                Customize your learning experience
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {preferences.map(field => (

              <div key={field.name}>

                <label
                  htmlFor={field.name}
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  {field.label}
                </label>

                <select
                  id={field.name}
                  name={field.name}
                  value={currentProfile[field.name]}
                  onChange={handleChange}
                  disabled={!editing}
                  className={inputClass}
                >

                  {field.options.map(option => (

                    <option key={option} value={option}>

                      {field.name === 'studyHours'
                        ? `${option} ${option === '1' ? 'Hour' : 'Hours'}`
                        : option}

                    </option>

                  ))}

                </select>

              </div>

            ))}

          </div>

          <div className="flex items-start gap-3 bg-indigo-50 rounded-xl p-4 mt-6">

            <Target
              size={23}
              className="text-indigo-600 shrink-0"
            />

            <div>

              <h3 className="font-semibold text-indigo-700">
                Personalized Learning
              </h3>

              <p className="text-sm text-gray-600 mt-1">
                Your preferences will help the AI generate personalized
                roadmaps, quizzes and learning recommendations after
                backend integration.
              </p>

            </div>

          </div>

        </section>


        {/* Form Actions */}

        {editing && (

          <div className="flex flex-wrap justify-end gap-3">

            <button
              type="button"
              onClick={cancelEditing}
              className="flex items-center gap-2 border border-gray-200 bg-white rounded-xl px-6 py-3 cursor-pointer"
            >
              <X size={18} />
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-3 font-semibold cursor-pointer"
            >
              <Save size={18} />
              Save Changes
            </button>

          </div>

        )}

      </form>

      <p className="text-xs text-gray-500 text-center">
        Preview mode — profile details and statistics use sample data.
        Changes are not permanently saved.
      </p>

    </div>

  )

}

export default Profile
