import React, { useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';

// Define the shape of our poster data
interface PosterData {
  schoolName: string;
  subHeader: string;
  title: string;
  subtitle: string;
  organizedBy: string;
  date: string;
  time: string;
  venue: string;
  footerText: string;
  accentColor: string;
  logoUrl: string | null;
  mstLogoUrl: string | null;
  illustrationUrl: string | null;
  // Individual Character Images
  student1Img: string | null;
  student2Img: string | null;
  student3Img: string | null;
  hostImg: string | null;
}

const App = () => {
  // Default State - Updated with a "Cool" Sky Blue theme
  const [data, setData] = useState<PosterData>({
    schoolName: "Global Educational Academy",
    subHeader: "Presents the Annual",
    title: "QUIZ COMPETITION", 
    subtitle: "Battle of the Brains",
    organizedBy: "Secondary Section Teachers",
    date: "October 25, 2023",
    time: "09:00 AM - 12:00 PM",
    venue: "School Auditorium, Main Block",
    footerText: "Knowledge is Power • Register at the Office",
    accentColor: "#0ea5e9", // Vibrant Sky Blue
    logoUrl: null,
    mstLogoUrl: null,
    illustrationUrl: null,
    student1Img: null,
    student2Img: null,
    student3Img: null,
    hostImg: null,
  });

  // Secondary accent for the "Cool" theme (Lime Green)
  const secondaryAccent = "#84cc16"; 

  const posterRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Handlers
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (key: keyof PosterData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setData(prev => ({ ...prev, [key]: event.target?.result as string }));
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleDownload = async () => {
    if (!posterRef.current) return;
    setIsDownloading(true);
    
    try {
      // 1. Create a container for the clone that sits off-screen
      // This isolates the clone from the preview's CSS scaling transforms
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.top = '-10000px';
      container.style.left = '-10000px';
      container.style.zIndex = '-1000';
      document.body.appendChild(container);

      // 2. Clone the poster element
      // cloneNode(true) creates a deep copy of the element
      const clone = posterRef.current.cloneNode(true) as HTMLElement;
      
      // 3. Reset transforms on the clone and enforce dimensions
      // This ensures html2canvas sees the element at its full, native A4 pixel size
      clone.style.transform = "none";
      clone.style.width = "794px";
      clone.style.height = "1123px";
      
      container.appendChild(clone);

      // 4. Generate canvas from the unscaled clone
      // @ts-ignore
      const canvas = await window.html2canvas(clone, {
        scale: 2, // Output resolution factor (2 = 1588x2246px)
        useCORS: true,
        backgroundColor: "#ffffff",
        width: 794,
        height: 1123,
        windowWidth: 794,
        windowHeight: 1123
      });

      // 5. Clean up the DOM
      document.body.removeChild(container);

      // 6. Trigger download
      const link = document.createElement('a');
      link.download = `quiz-poster-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

    } catch (err) {
      console.error("Download failed", err);
      alert("Failed to download poster. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  // Helper to split title for visual effect if it contains space
  const titleParts = data.title.split(' ');
  const titleMain = titleParts[0] || "QUIZ";
  const titleSub = titleParts.slice(1).join(' ') || "COMPETITION";

  return (
    <div className="min-h-screen flex flex-col md:flex-row text-slate-800 font-sans">
      
      {/* --- LEFT SIDEBAR: CONTROLS --- */}
      <div className="w-full md:w-96 bg-white border-r border-gray-200 overflow-y-auto h-screen p-6 shadow-xl z-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Poster Maker</h1>
          <p className="text-sm text-gray-500">Customize your school event poster</p>
        </div>

        {/* Form Fields */}
        <div className="flex flex-col gap-4">
          <SectionTitle>General Info</SectionTitle>
          <InputGroup label="School Name" name="schoolName" value={data.schoolName} onChange={handleChange} />
          <InputGroup label="Event Title" name="title" value={data.title} onChange={handleChange} />
          <InputGroup label="Subtitle" name="subtitle" value={data.subtitle} onChange={handleChange} />
          
          <SectionTitle>Organizer</SectionTitle>
          <InputGroup label="Organized By" name="organizedBy" value={data.organizedBy} onChange={handleChange} />

          <SectionTitle>Event Details</SectionTitle>
          <InputGroup label="Date" name="date" type="text" value={data.date} onChange={handleChange} />
          <InputGroup label="Time" name="time" type="text" value={data.time} onChange={handleChange} />
          <InputGroup label="Venue" name="venue" type="text" value={data.venue} onChange={handleChange} />
          
          <SectionTitle>Images & Logos</SectionTitle>
          <div className="grid grid-cols-2 gap-2">
            <div>
                <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">School Logo</label>
                <input type="file" accept="image/*" onChange={handleImageUpload('logoUrl')} className="text-xs w-full" />
            </div>
            <div>
                <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">MST Logo</label>
                <input type="file" accept="image/*" onChange={handleImageUpload('mstLogoUrl')} className="text-xs w-full" />
            </div>
          </div>
          
          <SectionTitle>Character Uploads (No BG)</SectionTitle>
          <p className="text-[10px] text-gray-400 -mt-2 mb-2">Upload transparent PNGs to replace the cartoons.</p>
          
          <div className="grid grid-cols-2 gap-3">
             <div className="bg-sky-50 p-2 rounded border border-sky-100">
                <label className="block text-[10px] font-bold uppercase text-sky-700 mb-1">Student 1 (Left)</label>
                <input type="file" accept="image/*" onChange={handleImageUpload('student1Img')} className="text-xs w-full text-slate-500" />
             </div>
             <div className="bg-orange-50 p-2 rounded border border-orange-100">
                <label className="block text-[10px] font-bold uppercase text-orange-700 mb-1">Student 2 (Center)</label>
                <input type="file" accept="image/*" onChange={handleImageUpload('student2Img')} className="text-xs w-full text-slate-500" />
             </div>
             <div className="bg-purple-50 p-2 rounded border border-purple-100">
                <label className="block text-[10px] font-bold uppercase text-purple-700 mb-1">Student 3 (Right)</label>
                <input type="file" accept="image/*" onChange={handleImageUpload('student3Img')} className="text-xs w-full text-slate-500" />
             </div>
             <div className="bg-gray-100 p-2 rounded border border-gray-200">
                <label className="block text-[10px] font-bold uppercase text-gray-700 mb-1">Host (Right)</label>
                <input type="file" accept="image/*" onChange={handleImageUpload('hostImg')} className="text-xs w-full text-slate-500" />
             </div>
          </div>

          <div className="mt-2 pt-2 border-t border-dashed border-gray-200">
            <label className="block text-xs font-semibold uppercase text-gray-400 mb-1">Or Replace Entire Scene</label>
            <input type="file" accept="image/*" onChange={handleImageUpload('illustrationUrl')} className="block w-full text-xs text-slate-500" />
          </div>
          
          <SectionTitle>Design</SectionTitle>
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Accent Color</label>
            <div className="flex items-center gap-2">
              <input 
                type="color" 
                name="accentColor" 
                value={data.accentColor} 
                onChange={handleChange}
                className="h-10 w-10 border-0 p-0 rounded cursor-pointer"
              />
              <span className="text-sm font-mono text-gray-500">{data.accentColor}</span>
            </div>
          </div>

          <SectionTitle>Footer</SectionTitle>
          <InputGroup label="Footer Text" name="footerText" value={data.footerText} onChange={handleChange} />
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100">
          <button 
            onClick={handleDownload}
            disabled={isDownloading}
            className={`w-full py-3 px-4 rounded-lg font-bold text-white shadow-md transition-all
              ${isDownloading ? 'bg-gray-400 cursor-not-allowed' : 'bg-sky-600 hover:bg-sky-700 active:scale-95'}`}
          >
            {isDownloading ? 'Generating...' : 'Download Poster'}
          </button>
        </div>
      </div>

      {/* --- RIGHT SIDE: PREVIEW AREA --- */}
      <div className="flex-1 bg-gray-100 p-4 md:p-10 flex items-center justify-center overflow-auto">
        
        {/* Poster Container - A4 Aspect Ratio */}
        <div className="relative shadow-2xl transition-transform duration-300 origin-top scale-[0.5] sm:scale-[0.6] md:scale-[0.7] lg:scale-[0.8] xl:scale-[0.9] 2xl:scale-100">
          
          {/* This div is exactly A4 size in pixels at 96 DPI (approx) for screen, scaled via CSS transform */}
          <div 
            ref={posterRef}
            id="poster-canvas"
            className="bg-white relative overflow-hidden flex flex-col"
            style={{ 
              width: '794px', 
              height: '1123px',
              // A very subtle cool gradient background
              background: `linear-gradient(180deg, #ffffff 0%, #f0f9ff 100%)`
            }}
          >
            {/* Background Pattern */}
            <BackgroundPattern color={data.accentColor} secondary={secondaryAccent} />
            
            {/* --- POSTER CONTENT --- */}
            
            {/* Header Section (Logos & School Name) */}
            <div className="flex justify-between items-start px-12 pt-12 relative z-10 w-full h-44">
              {/* Left: School Logo */}
              <div className="w-36 flex justify-center">
                {data.logoUrl ? (
                  <img src={data.logoUrl} alt="School Logo" className="h-32 w-32 object-contain drop-shadow-lg bg-white rounded-full p-2 border-2 border-gray-100" />
                ) : (
                  <div className="h-32 w-32 rounded-full bg-white border-4 border-dashed border-sky-200 flex items-center justify-center text-gray-400 text-xs font-bold text-center p-2 shadow-sm uppercase">
                    School Logo Here
                  </div>
                )}
              </div>

              {/* Center: School Name */}
              <div className="flex-1 text-center px-4 mt-6">
                 <h2 className="text-3xl tracking-wide uppercase font-black text-slate-800 mb-1 font-serif-display leading-tight">
                  {data.schoolName}
                </h2>
                <div className="inline-block px-4 py-1 rounded-full bg-slate-100 mt-1">
                  <p className="text-slate-500 text-lg italic font-medium tracking-wide">{data.subHeader}</p>
                </div>
              </div>

              {/* Right: MST Logo (Rectangular) */}
              <div className="w-36 flex justify-center">
                {data.mstLogoUrl ? (
                  <img src={data.mstLogoUrl} alt="MST Logo" className="h-32 w-auto object-contain drop-shadow-lg" />
                ) : (
                  <div className="h-32 w-32 bg-white/50 border-4 border-dashed border-lime-200 flex items-center justify-center text-gray-400 text-xs font-bold text-center p-2 shadow-sm rounded-lg uppercase">
                    MST Logo Here
                  </div>
                )}
              </div>
            </div>

            {/* Main Title Section */}
            <div className="mt-6 mb-2 px-8 relative z-10 text-center flex flex-col items-center">
              <div className="relative">
                {/* 
                   COOL 3D TITLE EFFECT 
                */}
                <h1 
                  className="text-[10rem] font-black text-center font-sans leading-none tracking-tighter"
                  style={{ 
                    color: 'white',
                    WebkitTextStroke: `4px ${data.accentColor}`,
                    // Layered shadows for 3D Block effect
                    textShadow: `
                      1px 1px 0 ${data.accentColor},
                      2px 2px 0 ${data.accentColor},
                      3px 3px 0 ${data.accentColor},
                      4px 4px 0 ${data.accentColor},
                      5px 5px 0 ${data.accentColor},
                      6px 6px 0 ${data.accentColor},
                      7px 7px 0 ${data.accentColor},
                      8px 8px 0 ${secondaryAccent},
                      9px 9px 0 ${secondaryAccent},
                      10px 10px 0 ${secondaryAccent},
                      11px 11px 0 ${secondaryAccent},
                      12px 12px 0 ${secondaryAccent},
                      20px 20px 20px rgba(0,0,0,0.2)
                    `
                  }}
                >
                  {titleMain}
                </h1>
                
                {/* Secondary Title Word (COMPETITION) */}
                {titleSub && (
                  <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 w-[120%]">
                     <div 
                        className="py-3 transform -skew-x-12 shadow-xl border-4 border-white"
                        style={{ backgroundColor: secondaryAccent }}
                     >
                      <h3 className="text-5xl font-black tracking-[0.2em] uppercase text-white transform skew-x-12 font-sans drop-shadow-md">
                        {titleSub}
                      </h3>
                     </div>
                  </div>
                )}
              </div>
              
              <div className="mt-12">
                 <h3 className="text-2xl font-bold text-slate-500 tracking-[0.3em] uppercase">
                  {data.subtitle}
                 </h3>
              </div>
            </div>

            {/* 
              --- Illustration Section --- 
            */}
            <div className="flex justify-center my-4 relative z-10 w-full px-8 h-[380px] items-end">
               {data.illustrationUrl ? (
                 <img 
                    src={data.illustrationUrl} 
                    alt="Event Illustration" 
                    className="max-h-full max-w-full object-contain drop-shadow-2xl hover:scale-105 transition-transform"
                 />
               ) : (
                 <PodiumIllustration 
                    primaryColor={data.accentColor} 
                    secondaryColor={secondaryAccent} 
                    student1Img={data.student1Img}
                    student2Img={data.student2Img}
                    student3Img={data.student3Img}
                    hostImg={data.hostImg}
                 />
               )}
            </div>

            {/* Details Section - NO BOX / BLENDED DESIGN */}
            <div className="flex-1 flex flex-col items-center justify-start mt-2 z-10 mb-4 w-full px-12">
              
              <div className="w-full flex flex-col gap-6">
                
                {/* Top Row: Date & Time */}
                <div className="flex justify-between items-center w-full px-8">
                  {/* DATE */}
                  <DetailItem 
                    icon={<CalendarIcon color={data.accentColor} />}
                    label="DATE"
                    value={data.date}
                    color={data.accentColor}
                  />
                  
                  {/* Decorative vertical divider */}
                  <div className="h-20 w-0.5 border-l-4 border-dotted opacity-20" style={{ borderColor: '#000' }}></div>

                  {/* TIME */}
                  <DetailItem 
                    icon={<ClockIcon color={secondaryAccent} />}
                    label="TIME"
                    value={data.time}
                    color={secondaryAccent}
                    align="right"
                  />
                </div>

                {/* Horizontal Divider with center icon */}
                <div className="flex items-center justify-center gap-4 opacity-50">
                    <div className="h-0.5 w-32 bg-gray-300"></div>
                    <div className="text-gray-300">★</div>
                    <div className="h-0.5 w-32 bg-gray-300"></div>
                </div>

                {/* Bottom Row: Venue */}
                <div className="flex justify-center w-full">
                   <DetailItem 
                    icon={<LocationIcon color="#334155" />}
                    label="VENUE"
                    value={data.venue}
                    color="#334155"
                    align="center"
                  />
                </div>
              </div>

            </div>

             {/* Organized By Section - At the bottom as requested */}
            <div className="w-full flex justify-center pb-6 relative z-10">
               <div className="bg-white border-2 px-8 py-2 rounded-full shadow-md flex items-center gap-3" style={{ borderColor: data.accentColor }}>
                  <span className="uppercase text-xs font-bold tracking-widest text-gray-400">Organized By</span>
                  <span className="text-xl font-bold text-slate-800">{data.organizedBy}</span>
               </div>
            </div>

            {/* Footer */}
            <div 
              className="h-20 w-full flex items-center justify-center text-white text-xl font-black tracking-wider mt-auto relative overflow-hidden"
              style={{ backgroundColor: data.accentColor }}
            >
               {/* Stripes Pattern overlay on footer */}
               <div className="absolute inset-0 opacity-20" 
                    style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, #ffffff 10px, #ffffff 20px)' }}>
               </div>
               <span className="relative z-10 drop-shadow-md flex items-center gap-3">
                 <span>•</span> {data.footerText} <span>•</span>
               </span>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

// --- Helper Components ---

const InputGroup = ({ label, name, value, onChange, type = "text" }: any) => (
  <div>
    <label className="block text-xs font-semibold uppercase text-gray-500 mb-1 ml-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all text-sm"
    />
  </div>
);

const SectionTitle = ({ children }: { children?: React.ReactNode }) => (
  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider border-b border-gray-200 pb-2 mt-4 mb-2">
    {children}
  </h3>
);

const CalendarIcon = ({ color }: { color?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const ClockIcon = ({ color }: { color?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const LocationIcon = ({ color }: { color?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const DetailItem = ({ icon, label, value, align = 'left', color = '#1e293b' }: any) => {
  const alignmentClass = align === 'right' ? 'items-end text-right' : align === 'center' ? 'items-center text-center' : 'items-start text-left';
  
  return (
    <div className={`flex flex-col ${alignmentClass} gap-1 group`}>
      <div className="flex items-center gap-2 mb-1">
        <div className="transform group-hover:scale-110 transition-transform duration-300">
           {icon}
        </div>
        <span className="text-sm font-bold tracking-widest text-gray-400 uppercase">{label}</span>
      </div>
      <span 
        className="text-4xl lg:text-5xl font-black font-sans leading-none drop-shadow-sm"
        style={{ color: color }}
      >
        {value}
      </span>
    </div>
  );
};

// --- Illustration & Background Components ---

interface PodiumProps {
    primaryColor: string;
    secondaryColor: string;
    student1Img: string | null;
    student2Img: string | null;
    student3Img: string | null;
    hostImg: string | null;
}

// NEW: Placeholder that looks like the user's requested image (3 podiums + host)
const PodiumIllustration = ({ primaryColor, secondaryColor, student1Img, student2Img, student3Img, hostImg }: PodiumProps) => (
  <svg width="700" height="380" viewBox="0 0 700 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-lg">
    {/* Floor */}
    <ellipse cx="350" cy="360" rx="300" ry="15" fill="#000" fillOpacity="0.05" />

    {/* --- QUIZ LOGO (Trophy & ?) --- 
        Moved UP significantly to be "visible" as requested 
    */}
    <g transform="translate(350, 40)">
        {/* Glow */}
        <circle cx="0" cy="0" r="60" fill="white" fillOpacity="0.8" filter="blur(10px)" />
        
        {/* Trophy */}
        <path d="M-30 40 L30 40 L25 60 L-25 60 Z" fill="#b45309" /> {/* Base */}
        <path d="M0 40 L0 10" stroke="#f59e0b" strokeWidth="8" />
        <path d="M-35 -10 Q-35 40 0 40 Q35 40 35 -10 L45 -40 L-45 -40 Z" fill="#f59e0b" /> {/* Cup */}
        <path d="M-45 -30 C-65 -30 -65 0 -45 0" stroke="#f59e0b" strokeWidth="6" fill="none" /> {/* Handle L */}
        <path d="M45 -30 C65 -30 65 0 45 0" stroke="#f59e0b" strokeWidth="6" fill="none" /> {/* Handle R */}
        
        {/* Question Mark */}
        <circle cx="35" cy="-35" r="20" fill="white" stroke={secondaryColor} strokeWidth="4" />
        <text x="27" y="-25" fontSize="30" fontWeight="bold" fill={secondaryColor}>?</text>
    </g>

    {/* --- HOST (Right) --- */}
    <g transform="translate(560, 110)">
       {hostImg ? (
         <image href={hostImg} x="-60" y="0" width="120" height="250" preserveAspectRatio="xMidYMax" />
       ) : (
         <g>
            <path d="M20 250 L25 150 L65 150 L70 250" fill="#3f3f46" /> {/* Legs */}
            <path d="M10 100 L80 100 L70 160 L20 160 Z" fill="#92400e" /> {/* Suit Body */}
            <path d="M45 100 L45 160" stroke="#fff" strokeWidth="15" /> {/* Shirt */}
            <circle cx="45" cy="70" r="20" fill="#fca5a5" /> {/* Head */}
            <path d="M25 60 Q45 40 65 60" fill="#1e293b" /> {/* Hair */}
            <path d="M10 100 L-10 130" stroke="#92400e" strokeWidth="10" strokeLinecap="round"/> {/* Arm Pointing */}
            <path d="M80 100 L95 130" stroke="#92400e" strokeWidth="10" strokeLinecap="round"/> {/* Arm Holding */}
            <rect x="90" y="120" width="25" height="35" fill="white" stroke="#d4d4d8" transform="rotate(-10 90 120)" /> {/* Clipboard */}
         </g>
       )}
    </g>

    {/* --- PODIUM 1 (Left) --- */}
    <g transform="translate(100, 150)">
        {/* Student - Behind Podium */}
        <g transform="translate(0, -10)">
            {student1Img ? (
                <image href={student1Img} x="10" y="20" width="80" height="140" preserveAspectRatio="xMidYMax" />
            ) : (
                <g>
                    <circle cx="50" cy="50" r="20" fill="#fca5a5" />
                    <path d="M30 40 Q50 20 70 40 L70 60 L30 60 Z" fill="#1e293b" /> {/* Hair */}
                    <path d="M20 80 L80 80 L70 140 L30 140 Z" fill="#cbd5e1" /> {/* Shirt */}
                </g>
            )}
        </g>
        
        {/* Podium */}
        <path d="M10 140 L90 140 L80 280 L20 280 Z" fill="#1e3a8a" stroke="#1e40af" strokeWidth="2" />
        <path d="M5 130 L95 130 L90 140 L10 140 Z" fill="#172554" /> {/* Top Lip */}
        <rect x="35" y="180" width="30" height="50" fill="#fcd34d" opacity="0.8" rx="4" />
        <text x="50" y="215" fontSize="30" textAnchor="middle" fill="#78350f" fontWeight="bold" fontFamily="monospace">1</text>
        {/* Score */}
        <path d="M25 145 H75 V165 H25 Z" fill="#78350f" />
        <text x="50" y="160" fontSize="12" textAnchor="middle" fill="#fbbf24" fontFamily="monospace">430</text>
    </g>

    {/* --- PODIUM 2 (Center) --- */}
    <g transform="translate(250, 130)">
        {/* Student - Behind Podium */}
        <g transform="translate(0, -10)">
             {student2Img ? (
                <image href={student2Img} x="10" y="20" width="80" height="140" preserveAspectRatio="xMidYMax" />
            ) : (
                <g>
                    <circle cx="50" cy="50" r="20" fill="#fca5a5" />
                    <path d="M30 40 Q50 30 70 40" fill="#ea580c" /> {/* Hair */}
                    <path d="M20 80 L80 80 L70 140 L30 140 Z" fill="#7f1d1d" /> {/* Shirt */}
                    <path d="M20 80 L-10 20" stroke="#fca5a5" strokeWidth="10" strokeLinecap="round" /> {/* Hand Up */}
                </g>
            )}
        </g>

        {/* Podium */}
        <path d="M10 140 L90 140 L80 280 L20 280 Z" fill="#1e3a8a" stroke="#1e40af" strokeWidth="2" />
        <path d="M5 130 L95 130 L90 140 L10 140 Z" fill="#172554" />
        <rect x="35" y="180" width="30" height="50" fill="#fcd34d" opacity="0.8" rx="4" />
        <text x="50" y="215" fontSize="30" textAnchor="middle" fill="#78350f" fontWeight="bold" fontFamily="monospace">2</text>
        {/* Score */}
        <path d="M25 145 H75 V165 H25 Z" fill="#78350f" />
        <text x="50" y="160" fontSize="12" textAnchor="middle" fill="#fbbf24" fontFamily="monospace">750</text>
    </g>

    {/* --- PODIUM 3 (Right) --- */}
    <g transform="translate(400, 150)">
        {/* Student */}
        <g transform="translate(0, -10)">
            {student3Img ? (
                <image href={student3Img} x="10" y="20" width="80" height="140" preserveAspectRatio="xMidYMax" />
            ) : (
                <g>
                    <circle cx="50" cy="50" r="20" fill="#fca5a5" />
                    <path d="M30 40 Q50 25 70 40" fill="#5b21b6" /> {/* Hair */}
                    <path d="M20 80 L80 80 L70 140 L30 140 Z" fill="#0e7490" /> {/* Shirt */}
                </g>
            )}
        </g>
        
        {/* Podium */}
        <path d="M10 140 L90 140 L80 280 L20 280 Z" fill="#1e3a8a" stroke="#1e40af" strokeWidth="2" />
        <path d="M5 130 L95 130 L90 140 L10 140 Z" fill="#172554" />
        <rect x="35" y="180" width="30" height="50" fill="#fcd34d" opacity="0.8" rx="4" />
        <text x="50" y="215" fontSize="30" textAnchor="middle" fill="#78350f" fontWeight="bold" fontFamily="monospace">3</text>
        {/* Score */}
        <path d="M25 145 H75 V165 H25 Z" fill="#78350f" />
        <text x="50" y="160" fontSize="12" textAnchor="middle" fill="#fbbf24" fontFamily="monospace">390</text>
    </g>
  </svg>
);

const BackgroundPattern = ({ color, secondary }: { color: string, secondary: string }) => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
       {/* Detailed Dot Grid Texture */}
       <div className="absolute inset-0" 
            style={{ 
              backgroundImage: `radial-gradient(${color} 1px, transparent 1px)`,
              backgroundSize: '20px 20px',
              opacity: 0.1
            }}>
       </div>

       {/* Large Geometric Blobs */}
       <div 
          className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-5 translate-x-1/3 -translate-y-1/2"
          style={{ backgroundColor: color }}
        />
        <div 
          className="absolute bottom-1/4 left-0 w-[400px] h-[400px] rounded-full opacity-5 -translate-x-1/3"
          style={{ backgroundColor: secondary }}
        />
        
        {/* Decorative Circles Outline */}
        <div className="absolute top-20 left-20 w-24 h-24 rounded-full border-4 opacity-10 border-dashed" style={{ borderColor: color }}></div>
        <div className="absolute bottom-40 right-10 w-40 h-40 rounded-full border-4 opacity-10 border-dotted" style={{ borderColor: secondary }}></div>

        {/* --- SCATTERED ACADEMIC ICONS --- */}
        
        {/* Lightbulb (Idea) */}
        <div className="absolute top-48 left-16 opacity-20" style={{ color: secondary }}>
           <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21h6v-1.5c0-.8.7-1.5 1.5-1.5h.5c1.1 0 2-.9 2-2V9c0-3.9-3.1-7-7-7S5 5.1 5 9v7c0 1.1.9 2 2 2h.5c.8 0 1.5.7 1.5 1.5V21zm2-18v2m0 16v2m-6-6h2m10 0h2"/></svg>
        </div>

        {/* Book */}
        <div className="absolute bottom-1/3 right-12 opacity-15" style={{ color: color }}>
           <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        </div>

        {/* Atom */}
        <div className="absolute top-1/4 right-1/4 opacity-10" style={{ color: secondary }}>
           <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="3"/><path d="M20.2 17.6c1.6-2.5 1.6-5.7 0-8.2-2.1-3.3-6.6-4.3-9.9-2.2S5.9 13.8 8 17.1c1.6 2.5 5.2 3.5 8.2 1.6z" transform="rotate(45 12 12)"/><path d="M3.8 6.4c-1.6 2.5-1.6 5.7 0 8.2 2.1 3.3 6.6 4.3 9.9 2.2 3.3-2.1 4.3-6.6 2.2-9.9-1.6-2.5-5.2-3.5-8.2-1.6z" transform="rotate(45 12 12)"/></svg>
        </div>

        {/* Pencil */}
        <div className="absolute top-10 left-1/3 opacity-15 rotate-45" style={{ color: color }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
        </div>
        
        {/* Math Symbols */}
        <div className="absolute top-32 right-1/4 opacity-10" style={{ color }}>
           <span className="text-6xl font-mono font-bold">÷</span>
        </div>
        <div className="absolute bottom-60 right-20 opacity-10 rotate-12" style={{ color: secondary }}>
            <span className="text-6xl font-mono font-bold">%</span>
        </div>
        <div className="absolute top-1/2 left-8 opacity-10" style={{ color: secondary }}>
            <span className="text-7xl font-serif font-bold">π</span>
        </div>
        
        {/* Abstract Letters */}
        <div className="absolute bottom-20 left-10 opacity-10" style={{ color }}>
           <span className="text-8xl font-black font-sans">?</span>
        </div>
        <div className="absolute top-1/2 right-4 opacity-10" style={{ color: secondary }}>
           <span className="text-9xl font-black font-serif">A+</span>
        </div>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);