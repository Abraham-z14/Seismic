
import { NavLink } from 'react-router'
import './Navbar.css'

function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      <NavLink to="/" end>
        Dashboard
      </NavLink>

      <NavLink to="/explore">
        Explore
      </NavLink>

      <NavLink to="/locations">
        Locations
      </NavLink>

      <NavLink to="/compare">
        Compare
      </NavLink>

      <NavLink to="/map">
        World Map
      </NavLink>

      <NavLink to="/outlook">
        Outlook
      </NavLink>

      <NavLink to="/about">
        About
      </NavLink>
    </nav>
  )
}

export default Navbar
