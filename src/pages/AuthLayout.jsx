import { Outlet } from 'react-router-dom'
import Logo from '../components/Logo'
import Stars from '../components/Stars'

export default function AuthLayout() {
  return (
    <div className="auth">
      <main className="auth-form">
        <Logo />
        <div className="auth-content"><Outlet /></div>
        <p className="auth-contact">Software Engineering, <a href="tel:+593984743556">+593 984 743 556</a></p>
      </main>
      <div className="auth-side" aria-hidden="true"><Stars /></div>
    </div>
  )
}
