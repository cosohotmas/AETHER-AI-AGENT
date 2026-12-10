import { useRef } from "react";
import Hero from "./components/Hero";
import Capabilities from "./components/Capabilities";
import AgentSimulator from "./components/AgentSimulator";
import ComhwalMailer from "./components/ComhwalMailer";
import ShoppingPriceBot from "./components/ShoppingPriceBot";
import ChatSandbox from "./components/ChatSandbox";
import Footer from "./components/Footer";

export default function App() {
  const simulatorRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  const scrollToSimulator = () => {
    simulatorRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToChat = () => {
    chatRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 flex flex-col justify-between" id="app-wrapper">
      {/* Upper background ambiance */}
      <div className="relative w-full">
        <Hero 
          onScrollToSimulator={scrollToSimulator} 
          onScrollToChat={scrollToChat} 
        />
        
        <Capabilities />
        
        <div ref={simulatorRef}>
          <AgentSimulator />
        </div>

        <ComhwalMailer />

        <ShoppingPriceBot />
        
        <div ref={chatRef}>
          <ChatSandbox />
        </div>
        
        <Footer />
      </div>
    </div>
  );
}
