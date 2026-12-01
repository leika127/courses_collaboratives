import { Routes, Route, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Accueil from './components/Accueil'
import ListeCourses from './components/Listecourse'
import Navbarre from "./components/Navbarre";
import Rayons from './components/Rayons'
import RayonDetail from './components/RayonDetail'
import RegisterForm from './components/RegisterForm'
import RouteProtegee from './components/RouteProtegee'
import Utilisateurs from './components/compte/Utilisateurs'
import Compte from './components/compte/Compte';
import Historique from './components/historique/Historique'
import Connexion from './pages/Connexion'
import EnteteAuth from './components/EnteteAuth'

function App() {
  const { utilisateur } = useAuth()
  const { pathname } = useLocation()
  const surPageAuth = pathname === '/connexion' || pathname === '/inscription'

  return (
    <div className="app">
      <main className="page">
        {surPageAuth && <EnteteAuth />}
        <Routes>
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/inscription" element={<RegisterForm />} />
          <Route path="/" element={<RouteProtegee><Accueil /></RouteProtegee>} />
          <Route path="/liste" element={<RouteProtegee><ListeCourses /></RouteProtegee>} />
          <Route path="/rayons" element={<RouteProtegee><Rayons /></RouteProtegee>} />
          <Route path="/rayons/:id" element={<RouteProtegee><RayonDetail /></RouteProtegee>} />
          <Route path="/utilisateurs" element={<RouteProtegee><Utilisateurs /></RouteProtegee>} />
          <Route path="/historique" element={<RouteProtegee><Historique /></RouteProtegee>} />
          <Route path="/compte" element={<RouteProtegee><Compte /></RouteProtegee>} />
        </Routes>
      </main>
      {utilisateur && <Navbarre />}
    </div>
  )
}

export default App