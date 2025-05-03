import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { NavBar } from "./components/NavBar";
import { TrainingList } from "./pages/TrainingList";
import { CustomerList } from "./pages/CustomerList";



export function App() {
    return (
        <BrowserRouter>
            <NavBar />
            <main className="container mx-auto p-4">
                <Routes>
                    <Route path="/" element={<Navigate to="/customers" replace />} />
                    <Route path="/customers" element={<CustomerList />} />
                    <Route path="/trainings" element={<TrainingList />} />
                </Routes>
            </main>
        </BrowserRouter>
    );
}

