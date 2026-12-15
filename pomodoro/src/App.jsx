import './App.css'
import Home from './pages/home'
import { createBrowserRouter, RouterProvider } from "react-router";
function App() {

  const router = createBrowserRouter([
    {
      path: "/",
      element: <Home />
    },
    {
      path: "/login",
      element: <login />
    }
  ]);

  return (
    <>
      <RouterProvider router={router} />;
    </>
  )
}

export default App
