import { Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Landing } from "./pages/Landing";
import { Profile } from "./pages/Profile";
import { FindPartners } from "./pages/FindPartners";
import { Connections } from "./pages/Connections";
import { ConnectedPartner } from "./pages/ConnectedPartner";
import { PracticeMission } from "./pages/PracticeMission";
import { IncomingPracticeCall } from "./components/IncomingPracticeCall";
import { PracticeSocketProvider } from "./components/PracticeSocketProvider";

export default function App() {
  return (
    <div className="min-h-screen bg-bg">
      <PracticeSocketProvider>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/partners" element={<FindPartners />} />
        <Route path="/connections" element={<Connections />} />
        <Route path="/connections/:id" element={<ConnectedPartner />} />
        <Route path="/practice/:id" element={<PracticeMission />} />
      </Routes>
      <IncomingPracticeCall />
      </PracticeSocketProvider>
    </div>
  );
}
