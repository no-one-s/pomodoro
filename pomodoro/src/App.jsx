import './App.css'

import {
  createBrowserRouter,
  RouterProvider
} from 'react-router'

import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ProtectedRoute from './pages/ProtectedRoute'
import GuestRoute from './pages/GuestRoute'

function App() {

  const router = createBrowserRouter([

    {
      path: '/',
      element: <Home />
    },

    {
      element: <GuestRoute />,
      children: [
        {
          path: '/login',
          element: <Login />
        },
        {
          path: '/signup',
          element: <Signup />
        }
      ]
    },

    {
      element: <ProtectedRoute />,
      children: [
        {
          path: '/profile',
          element: <h1>Profile Page</h1>
        },
        {
          path: '/statistics',
          element: <h1>Statistics Page</h1>
        }
      ]
    }

  ])

  return <RouterProvider router={router} />
}

export default App