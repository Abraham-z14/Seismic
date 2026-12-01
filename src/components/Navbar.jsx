
import { NavLink } from 'react-router'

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

      <NavLink to="/about">
        About
      </NavLink>
    </nav>
  )
}

export default Navbar
