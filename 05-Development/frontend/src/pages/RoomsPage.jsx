import React, { useState } from "react";
import {
  Maximize,
  User,
  Coffee,
  ArrowRight,
  Grid,
  Home,
  Users,
  Sparkles,
  Info,
  Calendar,
  Crown,
  Compass,
  Feather,
} from "lucide-react";

import {
  roomsPageAllRooms as allRooms,
  roomsPageCategories as categories,
} from "../mockData";
import { useLanguage } from "../context/LanguageContext";

export default function RoomsPage() {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");

  // Map starting prices based on category for luxury feel
  const getStartingPrice = (category) => {
    if (category.includes("Bungalow")) return "1.800.000 ₫";
    if (category.includes("Villa")) return "3.600.000 ₫";
    return "9.000.000 ₫"; // Group/Collective
  };

  const getCategoryTranslation = (cat) => {
    switch (cat) {
      case "Tất cả": return t("roomsPage.categories.all");
      case "Phòng Đôi/Bungalow": return t("roomsPage.categories.double");
      case "Phòng Gia Đình/Villa": return t("roomsPage.categories.family");
      case "Phòng Cộng Đồng/Tập Thể": return t("roomsPage.categories.community");
      default: return cat;
    }
  };

  const getRoomTranslationKey = (title) => {
    switch (title) {
      case "Bungalow Gỗ Hướng Suối": return "roomsPage.items.bungalowStream";
      case "Bungalow Đá Cuội Bên Rừng": return "roomsPage.items.bungalowForest";
      case "Biệt Thự Đồi Trà Thiền Định": return "roomsPage.items.villaTea";
      case "Biệt Thự Gia Đình Sen Trắng": return "roomsPage.items.villaLotus";
      case "Nhà Sàn Cộng Đồng Đông Sơn": return "roomsPage.items.dormCommunity";
      case "Nhà Chung 50 Thung Lũng Xanh": return "roomsPage.items.dormValley";
      default: return null;
    }
  };

  const filteredRooms = allRooms.filter((room) => {
    return selectedCategory === "Tất cả" || room.category === selectedCategory;
  });

  // Custom ScrollReveal effect hook component inside page
  const ScrollReveal = ({ children, delay = 0 }) => {
    const [isVisible, setIsVisible] = useState(false);
    const ref = React.useRef(null);

    React.useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        },
        { threshold: 0.08 }
      );
      if (ref.current) observer.observe(ref.current);
      return () => {
        if (ref.current) observer.unobserve(ref.current);
      };
    }, []);

    return (
      <div
        ref={ref}
        className={`transition-all duration-1000 transform ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
        }`}
        style={{ transitionDelay: `${delay}ms` }}
      >
        {children}
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-b from-[#d5e5d3] via-[#e2ebe0] to-[#cbdcc9] text-[#14291c] min-h-screen font-sans overflow-x-hidden selection:bg-[#2d5a3b]/20 selection:text-[#2d5a3b]">
      
      {/* Fixed Side Vertical Index (Luxury Lookbook Index) */}
      <div className="hidden xl:flex fixed left-8 top-1/2 -translate-y-1/2 z-50 flex-col gap-8 text-xs font-bold text-[#2d5a3b]/40 uppercase tracking-[0.25em] pointer-events-none">
        <div className="flex items-center gap-3 rotate-90 origin-left translate-x-2.5">
          <span className="w-8 h-[1px] bg-[#2d5a3b]/40" />
          <span>{t("roomsPage.lookbook.space")}</span>
        </div>
        <div className="flex items-center gap-3 rotate-90 origin-left translate-x-2.5 mt-16">
          <span className="w-8 h-[1px] bg-[#2d5a3b]/40" />
          <span>{t("roomsPage.lookbook.suites")}</span>
        </div>
        <div className="flex items-center gap-3 rotate-90 origin-left translate-x-2.5 mt-16">
          <span className="w-8 h-[1px] bg-[#2d5a3b]/40" />
          <span>{t("roomsPage.lookbook.comparison")}</span>
        </div>
        <div className="flex items-center gap-3 rotate-90 origin-left translate-x-2.5 mt-16">
          <span className="w-8 h-[1px] bg-[#2d5a3b]/40" />
          <span>{t("roomsPage.lookbook.reviews")}</span>
        </div>
      </div>

      {/* 1. Parallax Cinematic Hero Banner */}
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden py-20 border-b border-[#2d5a3b]/10">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 transition-transform duration-[15000ms] scale-105"
          style={{ backgroundImage: `url('/resort_spa_hero_bg.png')` }}
        />
        {/* Soft Natural Sage Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#d5e5d3]/15 via-[#e2ebe0]/80 to-[#d5e5d3]" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-6">
          <ScrollReveal>
            <span className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.3em] text-[#2d5a3b] bg-white/90 border border-[#2d5a3b]/20 px-5 py-2.5 rounded-full shadow-sm shadow-[#2d5a3b]/5">
              <Crown className="h-3.5 w-3.5 text-[#2d5a3b] animate-pulse" />
              {t("roomsPage.hero.tagline")}
            </span>
          </ScrollReveal>

          <ScrollReveal delay={150}>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-8xl font-light tracking-wide text-[#14291c] leading-tight">
              {t("roomsPage.hero.title")} <br/>
              <span className="italic font-serif text-[#2d5a3b] font-normal">{t("roomsPage.hero.titleItalic")}</span>
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={300}>
            <div className="w-20 h-[1px] bg-[#2d5a3b]/30 mx-auto my-8" />
          </ScrollReveal>

          <ScrollReveal delay={400}>
            <p className="text-[#2b4d37] font-sans text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-light tracking-wide opacity-90">
              {t("roomsPage.hero.desc")}
            </p>
          </ScrollReveal>
        </div>
      </div>

      {/* 2. Minimalist Text Tabs Category Filter (Sticky header) */}
      <div className="bg-[#e2ebe0]/85 border-b border-[#2d5a3b]/10 py-4 sticky top-[72px] z-40 transition-all duration-300 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-8 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative py-2 text-xs font-semibold tracking-[0.2em] uppercase transition-all duration-300 cursor-pointer ${
                    active ? "text-[#2d5a3b]" : "text-[#4d7058] hover:text-[#14291c]"
                  }`}
                >
                  <span>{getCategoryTranslation(cat)}</span>
                  <span 
                    className={`absolute bottom-0 left-0 h-[1.5px] bg-[#2d5a3b] transition-all duration-300 ${
                      active ? "w-full" : "w-0"
                    }`} 
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Catalog-Style Luxury Showcase List (Overlapping Lookbook layout) */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-16">
            {filteredRooms.map((room, index) => {
              const isEven = index % 2 === 0;
              const formattedNumber = String(index + 1).padStart(2, "0");
              const key = getRoomTranslationKey(room.title);
              const title = key ? t(`${key}.title`) : room.title;
              const description = key ? t(`${key}.description`) : room.description;
              const amenity = key ? t(`${key}.amenity`) : room.amenity;
              const capacity = key ? t(`${key}.capacity`) : room.capacity;

              return (
                <ScrollReveal key={index}>
                  <div className={`flex flex-col lg:flex-row items-stretch ${isEven ? "" : "lg:flex-row-reverse"} relative`}>
                    
                    {/* Background Serif Numbering behind overlap card */}
                    <span className="hidden lg:block absolute -top-12 left-1/2 -translate-x-1/2 font-serif text-[180px] font-bold text-[#2d5a3b]/8 select-none pointer-events-none">
                      {formattedNumber}
                    </span>

                    {/* Image Column: 65% width with zoom and organic curves */}
                    <div className="w-full lg:w-[65%] rounded-tl-[100px] rounded-br-[100px] rounded-tr-[24px] rounded-bl-[24px] overflow-hidden shadow-xl relative min-h-[420px] lg:min-h-[500px] flex items-stretch border border-[#2d5a3b]/10 group z-0">
                      <img
                        src={room.image}
                        alt={title}
                        className="w-full h-full min-h-[420px] object-cover transition-transform duration-[8000ms] group-hover:scale-105"
                      />
                      {/* Light gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#cbdcc9]/85 via-transparent to-transparent pointer-events-none" />
                      
                      {/* Floating luxurious tags */}
                      <span className="absolute top-6 left-6 text-xs font-semibold uppercase tracking-[0.25em] bg-white/90 backdrop-blur-md text-[#2d5a3b] border border-[#2d5a3b]/15 px-5 py-2.5 rounded-full shadow-sm">
                        {getCategoryTranslation(room.category)}
                      </span>
                      
                      <span className="absolute bottom-6 right-6 text-xs font-medium tracking-wide bg-white/95 backdrop-blur-md text-[#14291c] px-5 py-2.5 rounded-md border border-[#2d5a3b]/10 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2d5a3b] animate-pulse" />
                        {amenity}
                      </span>
                    </div>

                    {/* Overlapping Content Column: floats and overlaps the image */}
                    <div className={`w-full lg:w-[48%] bg-white/80 backdrop-blur-md border border-[#2d5a3b]/10 p-6 sm:p-10 shadow-[0_15px_45px_rgba(45,90,59,0.03)] hover:border-[#2d5a3b]/25 rounded-3xl z-10 flex flex-col justify-between space-y-6 lg:self-center transition-all duration-500 ${
                      isEven ? "lg:-ml-24" : "lg:-mr-24"
                    }`}>
                      <div className="space-y-6">
                        <span className="text-xs font-bold text-[#2d5a3b] uppercase tracking-[0.25em] bg-[#eef4ed] border border-[#2d5a3b]/15 px-3 py-1.5 rounded-full inline-flex items-center gap-1.5">
                          <Crown className="h-3.5 w-3.5 text-[#2d5a3b]" />
                          Ngũ Sơn Living Suite
                        </span>
                        
                        <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#14291c] tracking-wide leading-tight border-b border-[#2d5a3b]/10 pb-4">
                          {title}
                        </h2>

                        <p className="text-[#2b4d37] font-sans text-sm leading-relaxed font-light tracking-wide opacity-95">
                          {description}
                        </p>

                        {/* Wellness Menu Specifications */}
                        <div className="grid grid-cols-3 gap-6 pt-4 border-b border-[#2d5a3b]/10 pb-6">
                          <div className="space-y-1">
                            <span className="text-[10px] text-[#4d7058] font-bold uppercase tracking-[0.15em] block">{t("roomsPage.catalog.space")}</span>
                            <span className="font-serif text-base text-[#14291c] font-light">{room.size}</span>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] text-[#4d7058] font-bold uppercase tracking-[0.15em] block">{t("roomsPage.catalog.capacity")}</span>
                            <span className="font-serif text-base text-[#14291c] font-light">{capacity}</span>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] text-[#4d7058] font-bold uppercase tracking-[0.15em] block">{t("roomsPage.catalog.method")}</span>
                            <span className="font-serif text-base text-[#14291c] font-light">{t("roomsPage.catalog.methodValue")}</span>
                          </div>
                        </div>

                        {/* Spacious Wellness Menu List */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 text-xs text-left">
                          <div className="space-y-3">
                            <span className="text-xs text-[#2d5a3b] font-bold uppercase tracking-[0.2em] block pl-2 border-l-2 border-[#2d5a3b]">
                              {t("roomsPage.catalog.included")}
                            </span>
                            <ul className="space-y-2 text-[#2b4c37] font-light pl-2">
                              {(t("roomsPage.catalog.includedItems") || []).map((item, i) => (
                                <li key={i} className="flex items-center gap-2">• {item}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-3">
                            <span className="text-xs text-[#2d5a3b] font-bold uppercase tracking-[0.2em] block pl-2 border-l-2 border-[#2d5a3b]">
                              {t("roomsPage.catalog.therapy")}
                            </span>
                            <ul className="space-y-2 text-[#2b4c37] font-light pl-2">
                              {(t("roomsPage.catalog.therapyItems") || []).map((item, i) => (
                                <li key={i} className="flex items-center gap-2">• {item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      {/* Pricing and Lookbook Action */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-6 pt-6 border-t border-[#2d5a3b]/10">
                        <div className="text-left flex flex-col justify-center">
                          <span className="text-xs text-[#2d5a3b] font-bold uppercase tracking-[0.2em]">{t("roomsPage.catalog.priceRef")}</span>
                          <span className="text-lg font-serif text-[#14291c] font-light tracking-wide mt-1">
                            {t("roomsPage.catalog.priceFrom")} {getStartingPrice(room.category)} <span className="text-xs text-sage-500 font-sans font-light">{t("roomsPage.catalog.perNight")}</span>
                          </span>
                        </div>
                        
                        <a
                          href="/dat-lich"
                          className="px-8 py-4 text-xs font-bold uppercase tracking-widest bg-gradient-to-r from-[#2d5a3b] to-[#1e3d27] text-white hover:from-[#3b754e] hover:to-[#264a30] rounded-full transition-all duration-300 shadow-md hover:shadow-[#2d5a3b]/20 hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer group"
                        >
                          <span>{t("roomsPage.catalog.requestBtn")}</span>
                          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                        </a>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Room Comparison Matrix Section */}
      <div className="py-16 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12 relative z-10">
          <ScrollReveal>
            <div className="max-w-xl mx-auto space-y-3">
              <span className="text-xs font-bold tracking-[0.25em] text-[#2d5a3b] uppercase block">
                {t("roomsPage.matrix.tagline")}
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#14291c] leading-tight">
                {t("roomsPage.matrix.title")}
              </h2>
              <div className="w-12 h-[1px] bg-[#2d5a3b]/30 mx-auto mt-4" />
            </div>
          </ScrollReveal>

          <ScrollReveal delay={200}>
            <div className="overflow-x-auto shadow-[0_15px_45px_rgba(45,90,59,0.03)] rounded-2xl border border-[#2d5a3b]/10 bg-white/75 backdrop-blur-md">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#eef4ed] text-[#2d5a3b] font-bold uppercase tracking-wider border-b border-[#2d5a3b]/10">
                    {(t("roomsPage.matrix.headers") || []).map((header, index) => (
                      <th key={index} className={`p-6 ${index === 0 ? "font-serif text-sm" : ""}`}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2d5a3b]/10 font-sans tracking-wide text-[#2b4c37]">
                  <tr className="hover:bg-[#eef4ed]/40 transition-colors">
                    {(t("roomsPage.matrix.row1") || []).map((cell, index) => (
                      <td key={index} className={`p-6 ${index === 0 ? "font-bold text-[#14291c] text-sm" : index === 1 ? "font-mono" : index === 5 ? "text-[#2d5a3b] font-semibold" : ""}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                  <tr className="hover:bg-[#eef4ed]/40 transition-colors">
                    {(t("roomsPage.matrix.row2") || []).map((cell, index) => (
                      <td key={index} className={`p-6 ${index === 0 ? "font-bold text-[#14291c] text-sm" : index === 1 ? "font-mono" : index === 5 ? "text-[#2d5a3b] font-semibold" : ""}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                  <tr className="hover:bg-[#eef4ed]/40 transition-colors">
                    {(t("roomsPage.matrix.row3") || []).map((cell, index) => (
                      <td key={index} className={`p-6 ${index === 0 ? "font-bold text-[#14291c] text-sm" : index === 1 ? "font-mono" : index === 5 ? "text-[#2d5a3b] font-semibold" : ""}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* 5. Luxury Testimonial Letters (Hand-written styled) */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <ScrollReveal>
            <div className="max-w-xl mx-auto space-y-3">
              <span className="text-xs font-bold tracking-[0.25em] text-[#2d5a3b] uppercase block">
                {t("roomsPage.reviews.tagline")}
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#14291c] leading-tight">
                {t("roomsPage.reviews.title")}
              </h2>
              <div className="w-12 h-[1px] bg-[#2d5a3b]/30 mx-auto mt-4" />
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
            {(t("roomsPage.reviews.items") || []).map((rev, index) => (
              <ScrollReveal key={index} delay={(index + 1) * 100}>
                <div className="p-8 sm:p-10 bg-white/80 border border-[#2d5a3b]/10 rounded-3xl relative shadow-[0_15px_45px_rgba(45,90,59,0.03)] group hover:border-[#2d5a3b]/25 transition-all duration-500">
                  <span className="text-5xl text-[#2d5a3b]/10 font-serif absolute top-4 right-8">“</span>
                  <div className="space-y-6">
                    <p className="text-sm text-[#2b4c37] font-sans font-light italic leading-relaxed tracking-wide">
                      "{rev.text}"
                    </p>
                    <div className="border-t border-[#2d5a3b]/10 pt-4 flex justify-between items-center text-[10px]">
                      <span className="font-bold text-[#14291c] uppercase tracking-wider">{rev.name}</span>
                      <span className="text-[#4d7058] font-mono">{rev.roomInfo}</span>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Minimalist fine-line Workflow Steps */}
      <div className="py-16 text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <ScrollReveal>
            <div className="max-w-xl mx-auto space-y-3">
              <span className="text-xs font-bold tracking-[0.2em] text-[#2d5a3b] uppercase block">
                {t("roomsPage.workflow.tagline")}
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#14291c] leading-tight">
                {t("roomsPage.workflow.title")}
              </h2>
              <div className="w-12 h-[1px] bg-[#2d5a3b]/30 mx-auto mt-4" />
            </div>
          </ScrollReveal>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 relative z-10 text-center">
            {(t("roomsPage.workflow.items") || []).map((step, index) => (
              <ScrollReveal key={index} delay={(index + 1) * 100}>
                <div className="space-y-4 group">
                  <div className="w-12 h-12 rounded-full bg-white/90 text-[#2d5a3b] border border-[#2d5a3b]/20 flex items-center justify-center font-bold font-mono text-sm mx-auto shadow-md group-hover:border-[#2d5a3b] group-hover:bg-[#eef4ed] transition-all duration-300">{step.step}</div>
                  <h5 className="font-sans text-xs font-bold text-[#14291c] uppercase tracking-wider">{step.title}</h5>
                  <p className="text-xs text-[#2b4c37] font-light leading-relaxed max-w-xs mx-auto">
                    {step.desc}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
