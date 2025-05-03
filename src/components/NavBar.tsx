import { NavLink } from "react-router-dom";


export function NavBar() {
    return (
        <nav className="p-4 bg-gray-100 flex space-x-4">

            <NavLink
                to="/customers"
                className={({ isActive }) =>
                    isActive ? "font-bold underline" : "text-gray-700"
                }
            >
                Asiakkaat
            </NavLink>
            <NavLink
                to="/trainings"
                className={({ isActive }) =>
                    isActive ? "font-bold underline" : "text-gray-700"
                }
            >
                Harjoitukset
            </NavLink>
        </nav>
    );

}