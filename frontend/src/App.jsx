import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Search from "./pages/Search.jsx";
import BusinessPage from "./pages/BusinessPage.jsx";
import StationPage from "./pages/StationPage.jsx";
import LinePage from "./pages/LinePage.jsx";
import AdminPage from "./pages/AdminPage.jsx";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/business/:slug" element={<BusinessPage />} />
        <Route path="/station/:slug" element={<StationPage />} />
        <Route path="/line/:slug" element={<LinePage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </Layout>
  );
}
