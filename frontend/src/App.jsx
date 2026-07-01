// import React from 'react'
// import { Route, Routes } from 'react-router-dom'
// import Home from './pages/Home'
// import Auth from './pages/auth'
// import { useEffect } from 'react'
// import axios from 'axios'
// import { useDispatch } from 'react-redux'
// import { setUserData } from './redux/userSlice'
// import InterviewPage from './pages/InterviewPage'
// import InterviewHistory from './pages/InterviewHistory'
// import Pricing from './pages/Pricing'
// import InterviewReport from './pages/InterviewReport'

// export const ServerUrl  = "http://localhost:8000"

// function App() {

//   const dispatch = useDispatch()
//   useEffect(()=>{
//     const getUser = async () => {
//       try {
//         const result = await axios.get(ServerUrl + "/api/user/current-user", {withCredentials:true})
//         dispatch(setUserData(result.data))
//       } catch (error) {
//         console.log(error)
//         dispatch(setUserData(null))
//       }
//     }
//     getUser()

//   },[dispatch])
//   return (
//     <Routes>
//       <Route path='/' element={<Home/>}/>
//       <Route path='/auth' element={<Auth/>}/>
//       <Route path='/interview' element={<InterviewPage/>}/>
//       <Route path='/history' element={<InterviewHistory/>}/>
//       <Route path='/pricing' element={<Pricing/>}/>
//       <Route path='/report/:id' element={<InterviewReport/>}/>



//     </Routes>
//   )
// }

// export default App

import React, { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Auth from './pages/auth'
import axios from 'axios'
import { useDispatch } from 'react-redux'
import { setUserData } from './redux/userSlice'
import InterviewPage from './pages/InterviewPage'
import InterviewHistory from './pages/InterviewHistory'
import Pricing from './pages/Pricing'
import InterviewReport from './pages/InterviewReport'
import FirebaseTest from './components/FirebaseTest'

export const ServerUrl = "http://localhost:8000"

function App() {

  const dispatch = useDispatch()

  useEffect(() => {
    const getUser = async () => {
      try {
        const token = localStorage.getItem("token")

        if (!token) {
          dispatch(setUserData(null))
          return
        }

        const result = await axios.get(
          ServerUrl + "/api/user/current-user",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        dispatch(setUserData(result.data))

      } catch (error) {
        console.log(error)
        dispatch(setUserData(null))
      }
    }

    getUser()
  }, [dispatch])

  return (
    <Routes>
      <Route path='/' element={<Home />} />
      <Route path='/auth' element={<Auth />} />
      <Route path='/firebase-test' element={<FirebaseTest />} />
      <Route path='/interview' element={<InterviewPage />} />
      <Route path='/history' element={<InterviewHistory />} />
      <Route path='/pricing' element={<Pricing />} />
      <Route path='/report/:id' element={<InterviewReport />} />
    </Routes>
  )
}

export default App