import { Link, useLocation } from "react-router-dom"
import './Navbar.css'

const liens = [
    { to: "/", label: "Accueil" },
    { to: "/personnages", label: "Personnages" },
    { to: "/tomes", label: "Tomes" },
    { to: "/chronologie", label: "Chronologie" },
    { to: "/lieux", label: "Lieux" },
    { to: "/musiques", label: "Musiques" },
]

function NavBar() {
    const { pathname } = useLocation()
    return (
        <div className="navbar">
            <Link to="/" className="brand" aria-label="Accueil du wiki">
                <img src="/images/icon-256.webp" alt="" width={36} height={36} className="brand-icon" />
                <span className="brand-text">
                    Yofukashi no Uta
                    <small>よふかしのうた</small>
                </span>
            </Link>
            <nav>
                {liens.map((lien) => (
                    <Link
                        key={lien.to}
                        to={lien.to}
                        className={pathname === lien.to ? "actif" : ""}
                        aria-current={pathname === lien.to ? "page" : undefined}
                    >
                        {lien.label}
                    </Link>
                ))}
            </nav>
        </div>
    )
}
export default NavBar
