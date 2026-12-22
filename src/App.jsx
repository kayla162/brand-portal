import { Route, Routes, useLocation } from "react-router-dom";
import AssistantWidget from "./components/AssistantWidget.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import AttractionsPage from "./pages/AttractionsPage.jsx";
import EventsPage from "./pages/EventsPage.jsx";
import FoodMapPage from "./pages/FoodMapPage.jsx";
import ItinerariesPage from "./pages/ItinerariesPage.jsx";
import TransportPage from "./pages/TransportPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import StayPage from "./pages/StayPage.jsx";

/**
 * 網站外框：每一頁共用的 Header 與 Footer 放這裡，
 * 中間的 <Routes> 決定要顯示哪一頁。
 *
 * 要新增頁面時，只要在下面多加一行 <Route>，
 * 再到 src/pages/ 建立對應的頁面元件即可。
 */
export default function App() {
  // 換頁時用 key 讓內容重新掛載，播一次淡入，切換不會那麼生硬
  const { pathname } = useLocation();

  return (
    <div id="top" className="min-h-dvh bg-canvas">
      <ScrollToTop />

      {/* 鍵盤使用者的跳過導覽連結：用 Tab 進入頁面時才會出現 */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-forest focus:px-5 focus:py-3 focus:text-sm focus:font-medium focus:text-white"
      >
        跳至主要內容
      </a>

      <Header />

      <main id="main" key={pathname} className="animate-page">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/stay" element={<StayPage />} />
          <Route path="/food-map" element={<FoodMapPage />} />
          <Route path="/attractions" element={<AttractionsPage />} />
          <Route path="/itineraries" element={<ItinerariesPage />} />
          <Route path="/transport" element={<TransportPage />} />
          <Route path="/events" element={<EventsPage />} />
          {/* 網址打錯時顯示首頁 */}
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      <Footer />

      {/* 右下角的長濱旅遊小管家（每一頁都有） */}
      <AssistantWidget />
    </div>
  );
}
