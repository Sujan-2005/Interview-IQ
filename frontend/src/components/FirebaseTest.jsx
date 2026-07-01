import React, { useState } from 'react'
import { auth, provider } from '../utils/firebase'
import { signInWithPopup } from 'firebase/auth'

function FirebaseTest() {
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)

  const testFirebaseInit = () => {
    setLoading(true)
    try {
      console.log('Firebase Auth Object:', auth)
      console.log('Firebase Provider:', provider)
      console.log('Auth App Name:', auth.app.name)
      
      if (auth && auth.app) {
        setResult('✅ Firebase initialized successfully!')
      } else {
        setResult('❌ Firebase initialization failed!')
      }
    } catch (error) {
      setResult(`❌ Error: ${error.message}`)
    }
    setLoading(false)
  }

  const testGoogleSignIn = async () => {
    setLoading(true)
    try {
      const response = await signInWithPopup(auth, provider)
      setResult(`✅ Google Sign-In Success! User: ${response.user.email}`)
      console.log('User:', response.user)
    } catch (error) {
      setResult(`❌ Google Sign-In Error: ${error.code} - ${error.message}`)
      console.error('Full Error:', error)
    }
    setLoading(false)
  }

  return (
    <div className='p-8 bg-yellow-100 border-2 border-yellow-500 rounded-lg m-4'>
      <h2 className='text-2xl font-bold mb-4'>🔧 Firebase Test Panel</h2>
      
      <div className='space-y-4'>
        <button
          onClick={testFirebaseInit}
          disabled={loading}
          className='bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50'
        >
          Test Firebase Init
        </button>

        <button
          onClick={testGoogleSignIn}
          disabled={loading}
          className='bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50'
        >
          Test Google Sign-In
        </button>

        <div className='mt-4 p-4 bg-white border-2 border-gray-300 rounded'>
          <h3 className='font-bold'>Result:</h3>
          <p className='text-sm mt-2'>{result || 'Click a button to test...'}</p>
        </div>

        <div className='mt-4 p-4 bg-gray-100 border-2 border-gray-400 rounded text-xs'>
          <h3 className='font-bold mb-2'>Environment Variables:</h3>
          <p>API Key: {import.meta.env.VITE_FIREBASE_APIKEY || '❌ NOT SET'}</p>
          <p>Auth Domain: interviewiq-ba6ba.firebaseapp.com</p>
          <p>Project ID: interviewiq-ba6ba</p>
        </div>
      </div>
    </div>
  )
}

export default FirebaseTest
