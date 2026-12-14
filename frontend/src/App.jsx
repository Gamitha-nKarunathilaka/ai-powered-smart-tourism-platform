import React from "react";
import './index.css';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar.jsx";
import HeroSection from "./components/Hero/HeroSection.jsx";
import ExperiencesGrid from "./components/Experiences/ExperiencesGrid.jsx";
import Testimonials from "./components/Reviews/Testimonials.jsx";
import Newsletter from "./components/Footer/Newsletter.jsx";
import Footer from "./components/Footer/Footer.jsx";
import SmartRecommender from "./Pages/Recommender.jsx";
import BlogPage from "./Pages/BlogPage.jsx";
import ArticlePage from "./Pages/ArticlePage.jsx";
import MapPage from "./Pages/MapsPage.jsx";
import ArticleFormPage from "./Pages/admin/ArticleFormPage.jsx";
import ManageArticlesPage from "./Pages/admin/ManageArticlesPage.jsx";
import ScrollToTop from "./ScrollTop.jsx";

function App() {
  return (
    <Router>
      <ScrollToTop />
      
      <main className="bg-background min-h-screen flex flex-col">
        <Navbar />

        <div className="flex-grow">
          <Routes>
            <Route
              path="/"
              element={
                <>
                  <HeroSection />
                  <ExperiencesGrid />
                  <Testimonials />
                  <Newsletter />
                </>
              }
            />

            <Route path="/plan-trip" element={<SmartRecommender />} />
            <Route path="/map" element={<MapPage/>} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<ArticlePage />} />
            
            <Route
              path="/admin/articles"
              element={<ManageArticlesPage />}
            />
            
            <Route
              path="/admin/articles/create"
              element={<ArticleFormPage />}
            />
            
            <Route
              path="/admin/articles/:slug/edit"
              element={<ArticleFormPage />}
            />
          </Routes>
        </div>

        <Footer />
      </main>
    </Router>
  );
}

export default App;