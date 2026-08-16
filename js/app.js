const { useState, useEffect, useMemo, useRef } = React;

// Helper Icon Component wrapper around Lucide icons
const Icon = ({ name, className = "w-5 h-5", ...props }) => {
  useEffect(() => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }, [name]);

  return <i data-lucide={name} className={className} {...props}></i>;
};

// Toast notification simple implementation
const Toast = ({ message, type, onClose }) => {
  if (!message) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-navyBrand-900 text-white px-5 py-3.5 rounded-xl shadow-2xl border border-brand-500/30 animate-bounce">
      <div className={`w-3 h-3 rounded-full ${type === 'error' ? 'bg-red-500' : 'bg-brand-500'}`}></div>
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 text-slate-400 hover:text-white">
        <Icon name="x" className="w-4 h-4" />
      </button>
    </div>
  );
};

// Official UNIQUE ERP Logo Brand Component
const UniqueErpLogo = ({ light = false, className = "" }) => (
  <div className={`flex items-center gap-3 cursor-pointer select-none ${className}`}>
    <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-md shadow-brand-500/30">
      <Icon name="graduation-cap" className="w-6 h-6 stroke-[2.5]" />
    </div>
    <div className="leading-none text-left">
      <span className={`text-2xl font-extrabold font-outfit tracking-tight ${light ? 'text-white' : 'text-navyBrand-500'}`}>
        UNIQUE <span className="text-brand-500">ERP</span>
      </span>
      <span className={`block text-[9px] uppercase font-bold tracking-widest ${light ? 'text-brand-300' : 'text-slate-500'}`}>
        Student Enrollment & IT Training ERP
      </span>
    </div>
  </div>
);

// Main UNIQUE ERP Application Component
function App() {
  // Navigation & View state
  const [currentView, setCurrentView] = useState("landing"); // "landing" | "login" | "app"
  const [appTab, setAppTab] = useState("dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Data state from window.UNIQUE_DATA
  const [data, setData] = useState(window.UNIQUE_DATA);
  const [selectedStudentId, setSelectedStudentId] = useState("STU001");
  const [selectedCounselorId, setSelectedCounselorId] = useState("CNS-001");

  // Search & Filter States
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  // Modals state
  const [modalState, setModalState] = useState({
    addStudent: false,
    addCounselor: false,
    addTrainer: false,
    addCourse: false,
    recordPayment: false,
    generateCert: false,
    previewCert: false,
    certData: null,
    addFollowup: false,
    demoRequest: false
  });

  // Notification Toast state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch Live Data from C++ Backend API Server (port 8080)
  useEffect(() => {
    const fetchCppBackendData = async () => {
      try {
        const [statsRes, studentsRes, counselorsRes, trainersRes, coursesRes, followupsRes, emiRes, examsRes, certsRes] = await Promise.all([
          fetch('http://localhost:8080/api/v1/stats'),
          fetch('http://localhost:8080/api/v1/students'),
          fetch('http://localhost:8080/api/v1/counselors'),
          fetch('http://localhost:8080/api/v1/trainers'),
          fetch('http://localhost:8080/api/v1/courses'),
          fetch('http://localhost:8080/api/v1/followups'),
          fetch('http://localhost:8080/api/v1/fee-emi'),
          fetch('http://localhost:8080/api/v1/exams'),
          fetch('http://localhost:8080/api/v1/certificates')
        ]);

        if (statsRes.ok && studentsRes.ok) {
          const stats = await statsRes.json();
          const students = await studentsRes.json();
          const counselors = await counselorsRes.json();
          const trainers = await trainersRes.json();
          const courses = await coursesRes.json();
          const followups = await followupsRes.json();
          const emiPayments = await emiRes.json();
          const examinations = await examsRes.json();
          const certificates = await certsRes.json();

          setData({
            stats,
            students,
            counselors,
            trainers,
            courses,
            followups,
            emiPayments,
            examinations,
            certificates
          });
          console.log("[C++ Backend] Connected to UNIQUE ERP C++ Server (http://localhost:8080)!");
        }
      } catch (err) {
        console.log("[C++ Backend] Standalone client mode / C++ fallback.", err);
      }
    };

    fetchCppBackendData();
  }, []);

  // Re-trigger Lucide icons when view or tab changes
  useEffect(() => {
    setTimeout(() => {
      if (window.lucide) window.lucide.createIcons();
    }, 100);
  }, [currentView, appTab, selectedStudentId, isSidebarCollapsed, isMobileSidebarOpen, modalState]);

  // Selected student object
  const activeStudent = useMemo(() => {
    return data.students.find(s => s.id === selectedStudentId) || data.students[0];
  }, [data.students, selectedStudentId]);

  // Selected counselor object
  const activeCounselor = useMemo(() => {
    return data.counselors.find(c => c.id === selectedCounselorId) || data.counselors[0];
  }, [data.counselors, selectedCounselorId]);

  // Handle Login action
  const handleLogin = (e) => {
    if (e) e.preventDefault();
    setCurrentView("app");
    setAppTab("dashboard");
    showToast("Welcome back! Logged in as Administrator.");
  };

  // Handle Logout action
  const handleLogout = () => {
    setCurrentView("landing");
    showToast("Logged out successfully.");
  };

  // Quick navigation helper
  const navigateTo = (view, tab = "dashboard") => {
    setCurrentView(view);
    if (tab) setAppTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-brand-500 selection:text-white">
      
      {/* Top Contact Bar (Matching Official UNIQUE ERP Header) */}
      <div className="bg-navyBrand-500 text-white text-xs py-2 px-4 border-b border-navyBrand-600">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5"><Icon name="phone" className="w-3.5 h-3.5 text-brand-500" /> <span className="font-semibold text-brand-400">+91-8448479750</span></span>
            <span className="hidden sm:flex items-center gap-1.5"><Icon name="mail" className="w-3.5 h-3.5 text-brand-500" /> <span>info@uniqueerp.com</span></span>
            <span className="hidden md:flex items-center gap-1.5"><Icon name="map-pin" className="w-3.5 h-3.5 text-brand-500" /> <span>IT Training & Career Academy, India</span></span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-slate-300">100% Job Placement Assistance</span>
            <div className="w-px h-3 bg-slate-600"></div>
            <a href="#hero" onClick={() => navigateTo("landing")} className="text-brand-400 hover:underline font-semibold">Home</a>
            <a href="#about" onClick={() => navigateTo("landing")} className="hover:text-brand-400 font-semibold">About Us</a>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 1. PUBLIC MARKETING WEBSITE */}
      {/* ------------------------------------------------------------- */}
      {currentView === "landing" && (
        <div className="w-full">
          
          {/* Sticky Navbar */}
          <header className="sticky top-0 z-40 w-full glass-panel shadow-sm transition-all">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
              
              {/* Logo */}
              <div onClick={() => navigateTo("landing")}>
                <UniqueErpLogo />
              </div>

              {/* Nav links */}
              <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-navyBrand-500">
                <a href="#hero" className="hover:text-brand-500 transition-colors">HOME</a>
                <a href="#about" className="hover:text-brand-500 transition-colors">ABOUT US</a>
                <a href="#features" className="hover:text-brand-500 transition-colors">FEATURES</a>
                <a href="#modules" className="hover:text-brand-500 transition-colors">MODULES</a>
                <a href="#how-it-works" className="hover:text-brand-500 transition-colors">HOW IT WORKS</a>
                <a href="#reports" className="hover:text-brand-500 transition-colors">REPORTS</a>
                <a href="#cta" className="hover:text-brand-500 transition-colors">CONTACT</a>
              </nav>

              {/* Right CTA buttons */}
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => navigateTo("login")}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-navyBrand-500 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all"
                >
                  Sign In
                </button>
                <button 
                  onClick={() => navigateTo("app", "dashboard")}
                  className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white gradient-bg rounded-xl shadow-md shadow-brand-500/25 hover:shadow-lg hover:shadow-brand-500/40 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                >
                  <span>ERP Console</span>
                  <Icon name="arrow-right" className="w-4 h-4" />
                </button>
              </div>

            </div>
          </header>

          {/* Hero Section */}
          <section id="hero" className="relative pt-12 pb-24 md:pt-16 md:pb-28 overflow-hidden gradient-bg-subtle border-b border-brand-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                
                {/* Hero Left Text Content */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100 text-brand-800 text-xs font-bold uppercase tracking-wider border border-brand-300 shadow-sm">
                    <Icon name="sparkles" className="w-4 h-4 text-brand-600" />
                    <span>#1 IT Training & Academy Management ERP</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-navyBrand-500 font-outfit leading-tight tracking-tight">
                    Manage Your Entire Training Academy From <span className="text-brand-500">One Powerful Platform</span>
                  </h1>

                  <p className="text-base text-slate-700 leading-relaxed font-sans">
                    UNIQUE ERP helps educational institutions manage students, admissions, counselors, trainers, fees, EMI payments, course progress, examinations, certificates, and reports — all from one centralized platform.
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button 
                      onClick={() => navigateTo("app", "dashboard")}
                      className="px-7 py-3.5 text-sm font-bold text-white gradient-bg rounded-xl shadow-lg shadow-brand-500/30 hover:shadow-xl hover:shadow-brand-500/40 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                    >
                      <span>Get Started Free</span>
                      <Icon name="chevron-right" className="w-5 h-5" />
                    </button>

                    <a 
                      href="#about"
                      className="px-7 py-3.5 text-sm font-bold text-navyBrand-500 bg-white border border-slate-300 rounded-xl shadow-sm hover:bg-slate-50 hover:border-brand-500 transition-all flex items-center gap-2"
                    >
                      <Icon name="play-circle" className="w-5 h-5 text-brand-500" />
                      <span>Explore Courses & ERP</span>
                    </a>
                  </div>

                  <div className="pt-6 flex items-center gap-6 text-xs font-semibold text-slate-700 border-t border-brand-200">
                    <div className="flex items-center gap-2">
                      <Icon name="check-circle-2" className="w-5 h-5 text-brand-500" />
                      <span>13+ Years Training Excellence</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Icon name="check-circle-2" className="w-5 h-5 text-brand-500" />
                      <span>100% Placement Assistance</span>
                    </div>
                  </div>
                </div>

                {/* Hero Right ERP Dashboard Mockup */}
                <div className="lg:col-span-6 relative">
                  <div className="absolute -inset-4 bg-gradient-to-r from-brand-500/30 to-navyBrand-500/30 rounded-3xl blur-2xl opacity-50 -z-10 animate-pulse"></div>

                  <div className="bg-navyBrand-500 rounded-2xl p-3 shadow-2xl border border-navyBrand-600 text-white transform hover:scale-[1.01] transition-transform">
                    {/* Window Header */}
                    <div className="flex items-center justify-between pb-3 px-2 border-b border-navyBrand-600">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                        <div className="w-3 h-3 rounded-full bg-brand-500"></div>
                      </div>
                      <div className="bg-navyBrand-700 text-brand-400 text-xs px-3 py-1 rounded-md flex items-center gap-1 font-semibold">
                        <Icon name="lock" className="w-3 h-3" />
                        <span>app.uniqueerp.com/dashboard</span>
                      </div>
                      <div className="w-12"></div>
                    </div>

                    {/* Dashboard Inner Mockup */}
                    <div className="p-4 space-y-4 bg-navyBrand-800 rounded-b-xl text-left">
                      <div className="grid grid-cols-4 gap-2">
                        <div className="bg-navyBrand-700 p-2.5 rounded-xl border border-navyBrand-600">
                          <span className="text-[10px] text-slate-300 font-semibold">Total Students</span>
                          <p className="text-lg font-bold text-white">425</p>
                          <span className="text-[10px] text-brand-400 font-extrabold">↑ +14%</span>
                        </div>
                        <div className="bg-navyBrand-700 p-2.5 rounded-xl border border-navyBrand-600">
                          <span className="text-[10px] text-slate-300 font-semibold">Revenue</span>
                          <p className="text-lg font-bold text-brand-400">₹1.25 Cr</p>
                          <span className="text-[10px] text-brand-400 font-extrabold">↑ +18%</span>
                        </div>
                        <div className="bg-navyBrand-700 p-2.5 rounded-xl border border-navyBrand-600">
                          <span className="text-[10px] text-slate-300 font-semibold">Active Courses</span>
                          <p className="text-lg font-bold text-white">18</p>
                          <span className="text-[10px] text-slate-300 font-semibold">Active</span>
                        </div>
                        <div className="bg-navyBrand-700 p-2.5 rounded-xl border border-navyBrand-600">
                          <span className="text-[10px] text-slate-300 font-semibold">Pending EMI</span>
                          <p className="text-lg font-bold text-amber-400">34</p>
                          <span className="text-[10px] text-amber-400 font-bold">Action</span>
                        </div>
                      </div>

                      {/* Mock Chart */}
                      <div className="bg-navyBrand-700 p-3 rounded-xl border border-navyBrand-600">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-white">Monthly Enrollment & Admissions</span>
                          <span className="text-[10px] text-brand-400 font-bold">Live Data</span>
                        </div>
                        <div className="h-28 flex items-end justify-between gap-2 px-1">
                          {[35, 45, 60, 52, 75, 90, 110, 95, 120, 140, 155, 180].map((h, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                              <div className="w-full bg-brand-500 rounded-t-md" style={{ height: `${(h / 180) * 100}%` }}></div>
                              <span className="text-[9px] text-slate-400">{['J','F','M','A','M','J','J','A','S','O','N','D'][i]}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          </section>

          {/* EXACT FEATURE BANNER SECTION (Matching the user's reference image!) */}
          <section id="about" className="py-16 bg-navyBrand-500 text-white relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-left">
              
              {/* Angled Parallelogram Header Banner */}
              <div className="relative inline-block w-full max-w-2xl">
                <div className="angled-banner py-4 px-8 text-navyBrand-500 font-extrabold text-2xl md:text-3xl font-outfit tracking-wide shadow-xl">
                  Why Choose Unique ERP for IT Training?
                </div>
              </div>

              <div className="space-y-6 text-sm text-slate-200 leading-relaxed font-sans max-w-5xl">
                <p>
                  <strong className="text-white">Unique ERP</strong> stands out as the best IT training institute in Faridabad, delivering top-quality education and hands-on training to help students and professionals succeed in the competitive IT industry. With over 13 years of experience in training and development, we offer a wide range of job-oriented IT courses in India, including programming languages, cloud computing, web design, AI, Machine Learning, Data Science, Cybersecurity, Full Stack Development, DevOps, React JS, Node JS, AWS, Azure, Ethical Hacking, Data Analytics, Power BI, and more. Contact us at <strong className="text-brand-400 text-base">+91-8448479750</strong> for details!
                </p>

                <p>
                  Our expert trainers provide in-depth knowledge and practical exposure through live projects, ensuring you are job-ready. Whether you're a graduate or a working professional, our online IT training and specialized courses, such as <strong className="text-brand-400 underline cursor-pointer">SAP training</strong>, <strong className="text-brand-400 underline cursor-pointer">Java training</strong>, and Full Stack Developer courses, are designed to align with industry demands. We guide you to make informed career decisions and secure placements in top MNCs across India with our 100% placement assistance program.
                </p>

                <p>
                  At Unique ERP, we focus on delivering professional IT training that empowers you to stand out in the market. Our curriculum includes cutting-edge technologies like <strong className="text-brand-400">Python</strong>, <strong className="text-brand-400">Digital Marketing</strong>, <strong className="text-brand-400">Cloud Computing</strong>, DevOps, Ethical Hacking, and Data Analytics, ensuring you stay ahead in the tech world. We offer weekend batches, evening batches, and online classes to suit every schedule.
                </p>
              </div>

            </div>
          </section>

          {/* Trusted / Stats Section */}
          <section className="py-16 bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                
                <div className="p-6 rounded-2xl bg-brand-50/50 border border-brand-200">
                  <div className="text-4xl sm:text-5xl font-extrabold text-navyBrand-500 font-outfit mb-2">500+</div>
                  <div className="text-sm font-bold text-slate-800">Students Managed</div>
                  <p className="text-xs text-slate-600 mt-1">Across IT & Skill Domains</p>
                </div>

                <div className="p-6 rounded-2xl bg-brand-50/50 border border-brand-200">
                  <div className="text-4xl sm:text-5xl font-extrabold text-brand-600 font-outfit mb-2">20+</div>
                  <div className="text-sm font-bold text-slate-800">Training Programs</div>
                  <p className="text-xs text-slate-600 mt-1">Job-Oriented Curricula</p>
                </div>

                <div className="p-6 rounded-2xl bg-brand-50/50 border border-brand-200">
                  <div className="text-4xl sm:text-5xl font-extrabold text-navyBrand-500 font-outfit mb-2">15+</div>
                  <div className="text-sm font-bold text-slate-800">Professional Trainers</div>
                  <p className="text-xs text-slate-600 mt-1">Senior Tech Instructors</p>
                </div>

                <div className="p-6 rounded-2xl bg-brand-50/50 border border-brand-200">
                  <div className="text-4xl sm:text-5xl font-extrabold text-brand-600 font-outfit mb-2">10,000+</div>
                  <div className="text-sm font-bold text-slate-800">Student Records Managed</div>
                  <p className="text-xs text-slate-600 mt-1">100% Digital Audit History</p>
                </div>

              </div>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" className="py-24 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-navyBrand-500 bg-brand-200 px-3.5 py-1 rounded-full">All-In-One Education ERP</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-navyBrand-500 font-outfit">
                  Everything You Need to Manage Your Training Business
                </h2>
                <p className="text-base text-slate-600">
                  From lead counseling to final certificate issuance, UNIQUE ERP consolidates every phase of training operations into one seamless interface.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[
                  { icon: "users", title: "Student Management", desc: "Manage complete student information from admission to course completion with full digital profiles." },
                  { icon: "headphones", title: "Counselor Management", desc: "Track counselor calls, follow-ups, admissions, conversion rates, and revenue performance." },
                  { icon: "user-check", title: "Trainer Management", desc: "Manage trainers, assigned students, subjects, schedules, and individual workload balance." },
                  { icon: "book-open", title: "Course Management", desc: "Create and manage professional and technical courses, modules, duration, and pricing." },
                  { icon: "credit-card", title: "Fee & EMI Management", desc: "Track payments, installments, pending fees, overdue alerts, and total outstanding amounts." },
                  { icon: "bar-chart-3", title: "Course Progress", desc: "Monitor student module completion progress, real-time pace, and highlight behind-schedule learners." },
                  { icon: "file-check", title: "Examination Management", desc: "Manage exams, record marks, publish results, and track student performance metrics." },
                  { icon: "award", title: "Certificate Management", desc: "Auto-verify exam and progress requirements to generate, preview, and issue verified certificates." },
                  { icon: "pie-chart", title: "Reports & Analytics", desc: "Get powerful insights about admissions, revenue growth, student completion, and team performance." },
                ].map((item, idx) => (
                  <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all border border-slate-200 hover:border-brand-500 hover:-translate-y-1.5 group text-left">
                    <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-6 group-hover:bg-brand-500 group-hover:text-white transition-colors">
                      <Icon name={item.icon} className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-navyBrand-500 mb-2 font-outfit">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>

            </div>
          </section>

          {/* ERP Modules Section */}
          <section id="modules" className="py-24 bg-navyBrand-500 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-400 bg-navyBrand-700 px-3.5 py-1 rounded-full border border-navyBrand-600">Module Grid</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-outfit">
                  One Platform. Complete Control.
                </h2>
                <p className="text-base text-slate-300">
                  Explore all 14 comprehensive ERP modules built into UNIQUE ERP.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 text-left">
                {[
                  { name: "Dashboard", desc: "Executive KPI overview & live charts", icon: "layout-dashboard" },
                  { name: "Counselor Management", desc: "Calls, admissions & conversion tracking", icon: "headphones" },
                  { name: "Trainer Management", desc: "Instructor workload & student allocations", icon: "user-check" },
                  { name: "Course Management", desc: "Curricula, modules & pricing control", icon: "book-open" },
                  { name: "Student Management", desc: "Full 360° student directory & profile", icon: "users" },
                  { name: "Enrollment Management", desc: "6-step automated student onboarding", icon: "user-plus" },
                  { name: "Follow-up Management", desc: "CRM logs, feedback tags & reminders", icon: "history" },
                  { name: "Fee & EMI Management", desc: "Installment tracking & revenue recording", icon: "credit-card" },
                  { name: "Trainer Assignment", desc: "Batch & trainer mapping rules", icon: "git-pull-request" },
                  { name: "Course Progress", desc: "Module completion pace & alerts", icon: "line-chart" },
                  { name: "Examination", desc: "Marks entry, results & grade sheets", icon: "file-check" },
                  { name: "Certificate Management", desc: "Automated diploma generation & issue", icon: "award" },
                  { name: "Reports & Analytics", desc: "Exportable financial & growth insights", icon: "bar-chart" },
                  { name: "Global Search", desc: "Instant keyboard-driven lookup", icon: "search" }
                ].map((mod, idx) => (
                  <div key={idx} className="bg-navyBrand-600 p-6 rounded-2xl border border-navyBrand-700 hover:border-brand-500 transition-all group">
                    <div className="w-10 h-10 rounded-xl bg-navyBrand-700 text-brand-400 flex items-center justify-center mb-4 group-hover:bg-brand-500 group-hover:text-white transition-colors">
                      <Icon name={mod.icon} className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-white mb-1 font-outfit">{mod.name}</h3>
                    <p className="text-xs text-slate-300">{mod.desc}</p>
                  </div>
                ))}
              </div>

            </div>
          </section>

          {/* CTA Section */}
          <section id="cta" className="py-20 gradient-navy text-white relative overflow-hidden border-t-4 border-brand-500">
            <div className="max-w-5xl mx-auto px-4 text-center space-y-8 relative z-10">
              <h2 className="text-4xl sm:text-5xl font-extrabold font-outfit leading-tight">
                Ready to Simplify Your Training Academy Management?
              </h2>
              <p className="text-base text-slate-300 max-w-2xl mx-auto font-sans">
                Manage students, admissions, payments, trainers, courses, examinations, and certificates from one centralized ERP platform. Call <strong className="text-brand-400">+91-8448479750</strong> for instant onboard.
              </p>
              <div className="flex flex-wrap justify-center items-center gap-4">
                <button 
                  onClick={() => navigateTo("app", "dashboard")}
                  className="px-8 py-4 bg-brand-500 text-white font-extrabold rounded-xl shadow-lg hover:bg-brand-600 transition-all text-sm uppercase tracking-wider"
                >
                  Get Started Free
                </button>
                <button 
                  onClick={() => setModalState(prev => ({ ...prev, demoRequest: true }))}
                  className="px-8 py-4 bg-navyBrand-600 text-white font-bold rounded-xl border border-navyBrand-500 hover:bg-navyBrand-700 transition-all text-sm uppercase tracking-wider"
                >
                  Request Demo
                </button>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-navyBrand-900 text-slate-400 py-16 border-t border-navyBrand-800 text-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10 text-left">
              <div className="space-y-4">
                <UniqueErpLogo light={true} />
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Student Enrollment & IT Training ERP System. The complete operating system for modern educational academies in India.
                </p>
              </div>

              <div>
                <h4 className="text-white font-bold mb-4 font-outfit">Quick Links</h4>
                <ul className="space-y-2 text-xs">
                  <li><a href="#hero" className="hover:text-brand-400">Home</a></li>
                  <li><a href="#about" className="hover:text-brand-400">About Us</a></li>
                  <li><a href="#features" className="hover:text-brand-400">Features</a></li>
                  <li><a href="#modules" className="hover:text-brand-400">Modules</a></li>
                  <li><a href="#cta" className="hover:text-brand-400">Contact Us</a></li>
                </ul>
              </div>

              <div>
                <h4 className="text-white font-bold mb-4 font-outfit">IT Courses</h4>
                <ul className="space-y-2 text-xs">
                  <li><a href="#about" className="hover:text-brand-400">Full Stack Development</a></li>
                  <li><a href="#about" className="hover:text-brand-400">Python & Data Science</a></li>
                  <li><a href="#about" className="hover:text-brand-400">SAP & Java Training</a></li>
                  <li><a href="#about" className="hover:text-brand-400">Cloud Computing & DevOps</a></li>
                </ul>
              </div>

              <div>
                <h4 className="text-white font-bold mb-4 font-outfit">Contact Support</h4>
                <div className="space-y-2 text-xs text-slate-300">
                  <p><strong>Phone:</strong> +91-8448479750</p>
                  <p><strong>Email:</strong> info@uniqueerp.com</p>
                  <p><strong>Academy:</strong> IT Training Center, India</p>
                </div>
              </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-navyBrand-800 text-center text-xs text-slate-500">
              © 2026 UNIQUE ERP. All Rights Reserved. Designed for Educational Institutions & IT Academies.
            </div>
          </footer>

        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. SPLIT LOGIN PAGE */}
      {/* ------------------------------------------------------------- */}
      {currentView === "login" && (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-navyBrand-900">
          
          {/* Left Branding Pane */}
          <div className="lg:col-span-6 p-12 flex flex-col justify-between bg-navyBrand-500 text-white relative overflow-hidden">
            <div onClick={() => navigateTo("landing")}>
              <UniqueErpLogo light={true} />
            </div>

            <div className="my-auto space-y-6 max-w-md text-left">
              <span className="text-xs font-bold uppercase tracking-wider bg-brand-500/20 text-brand-400 px-3 py-1 rounded-full border border-brand-500/30">Education ERP OS</span>
              <h2 className="text-4xl font-extrabold font-outfit leading-tight">
                Empowering Training Academies to Manage Growth Effortlessly.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed font-sans">
                Streamline admissions, track counselor call conversions, assign trainers, calculate EMI fees, and issue verified certificates from one unified console.
              </p>
            </div>

            <div className="text-xs text-slate-400 text-left">
              © 2026 UNIQUE ERP Systems • Contact: +91-8448479750
            </div>
          </div>

          {/* Right Login Form Pane */}
          <div className="lg:col-span-6 p-8 sm:p-16 flex items-center justify-center bg-navyBrand-900">
            <div className="w-full max-w-md space-y-8 bg-navyBrand-800 p-8 rounded-3xl border border-navyBrand-700 shadow-2xl text-left">
              <div>
                <h3 className="text-2xl font-bold text-white font-outfit">Welcome Back</h3>
                <p className="text-xs text-slate-400 mt-1">Sign in to manage your UNIQUE ERP organization.</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-2">Email Address</label>
                  <div className="relative">
                    <input 
                      type="email" 
                      defaultValue="admin@uniqueerp.com"
                      className="w-full bg-navyBrand-900 border border-navyBrand-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-500" 
                      required 
                    />
                    <Icon name="mail" className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-2">Password</label>
                  <div className="relative">
                    <input 
                      type="password" 
                      defaultValue="••••••••••••"
                      className="w-full bg-navyBrand-900 border border-navyBrand-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-500" 
                      required 
                    />
                    <Icon name="lock" className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded border-navyBrand-700 bg-navyBrand-900 text-brand-500" />
                    <span>Remember Me</span>
                  </label>
                  <a href="#" className="text-brand-400 hover:underline">Forgot Password?</a>
                </div>

                <button 
                  type="submit"
                  className="w-full py-3.5 rounded-xl font-bold text-white gradient-bg shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-xs"
                >
                  <span>Sign In to ERP</span>
                  <Icon name="arrow-right" className="w-4 h-4" />
                </button>
              </form>

              <div className="pt-4 border-t border-navyBrand-700 text-center">
                <button 
                  onClick={handleLogin}
                  className="w-full py-2.5 bg-navyBrand-900 border border-navyBrand-700 rounded-xl text-xs font-bold text-brand-400 hover:bg-navyBrand-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Icon name="zap" className="w-4 h-4 text-brand-400" />
                  <span>1-Click Demo Login (Administrator)</span>
                </button>
              </div>

              <div className="text-center">
                <button onClick={() => navigateTo("landing")} className="text-xs text-slate-400 hover:text-white">
                  ← Back to Public Website
                </button>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. ADMIN ERP WEB APPLICATION (Cohesive Match) */}
      {/* ------------------------------------------------------------- */}
      {currentView === "app" && (
        <div className="flex h-screen overflow-hidden bg-slate-100">
          
          {/* Sidebar */}
          <aside className={`${isSidebarCollapsed ? 'w-20' : 'w-64'} bg-navyBrand-500 text-slate-300 flex flex-col justify-between transition-all duration-300 z-30 shrink-0 border-r border-navyBrand-600`}>
            
            <div>
              {/* Sidebar Header */}
              <div className="h-20 flex items-center justify-between px-5 border-b border-navyBrand-600">
                {!isSidebarCollapsed && (
                  <div onClick={() => setAppTab("dashboard")}>
                    <UniqueErpLogo light={true} />
                  </div>
                )}
                {isSidebarCollapsed && (
                  <div className="mx-auto w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center text-white font-extrabold">
                    U
                  </div>
                )}
                <button 
                  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                  className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-navyBrand-600 hidden lg:block"
                >
                  <Icon name={isSidebarCollapsed ? "chevron-right" : "chevron-left"} className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Menu */}
              <div className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-160px)]">
                {[
                  { id: "dashboard", label: "Dashboard", icon: "layout-dashboard" },
                  { id: "students", label: "Students", icon: "users", badge: data.students.length },
                  { id: "counselors", label: "Counselors", icon: "headphones" },
                  { id: "trainers", label: "Trainers", icon: "user-check" },
                  { id: "courses", label: "Courses", icon: "book-open" },
                  { id: "enrollmentWizard", label: "Enrollment", icon: "user-plus", highlight: true },
                  { id: "followups", label: "Follow-ups", icon: "history", badge: data.followups.filter(f=>f.status==='Pending').length },
                  { id: "feeEmi", label: "Fee & EMI", icon: "credit-card" },
                  { id: "courseProgress", label: "Course Progress", icon: "line-chart" },
                  { id: "examination", label: "Examination", icon: "file-check" },
                  { id: "certificates", label: "Certificates", icon: "award" },
                  { id: "reports", label: "Reports", icon: "bar-chart-3" },
                  { id: "settings", label: "Settings", icon: "settings" },
                ].map(item => {
                  const isActive = appTab === item.id || (appTab === "studentProfile" && item.id === "students");
                  return (
                    <button
                      key={item.id}
                      onClick={() => setAppTab(item.id)}
                      className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${
                        isActive 
                          ? 'bg-brand-500 text-white shadow-md shadow-brand-500/30' 
                          : item.highlight
                          ? 'text-brand-400 hover:bg-navyBrand-600 hover:text-white'
                          : 'text-slate-300 hover:bg-navyBrand-600 hover:text-white'
                      }`}
                      title={isSidebarCollapsed ? item.label : undefined}
                    >
                      <Icon name={item.icon} className="w-5 h-5 shrink-0" />
                      {!isSidebarCollapsed && (
                        <span className="truncate flex-1 text-left">{item.label}</span>
                      )}
                      {!isSidebarCollapsed && item.badge !== undefined && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-navyBrand-700 text-brand-400'}`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sidebar User Footer */}
            <div className="p-3 border-t border-navyBrand-600">
              <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between'} p-2 rounded-xl bg-navyBrand-600`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-500 flex items-center justify-center font-extrabold text-white text-xs">
                    AU
                  </div>
                  {!isSidebarCollapsed && (
                    <div className="text-left leading-tight">
                      <span className="block text-xs font-bold text-white truncate">Admin User</span>
                      <span className="block text-[10px] text-brand-400">Unique ERP Admin</span>
                    </div>
                  )}
                </div>

                {!isSidebarCollapsed && (
                  <button 
                    onClick={handleLogout}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-navyBrand-700"
                    title="Logout"
                  >
                    <Icon name="log-out" className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

          </aside>

          {/* Main ERP Right Section */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            
            {/* Top Header Bar */}
            <header className="h-20 bg-white border-b border-slate-200 px-6 flex items-center justify-between z-20 shrink-0">
              
              {/* Left Breadcrumb & Mobile sidebar toggle */}
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                  className="lg:hidden text-navyBrand-500 hover:text-black p-2"
                >
                  <Icon name="menu" className="w-6 h-6" />
                </button>

                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <span className="text-navyBrand-500 font-extrabold">UNIQUE ERP</span>
                  <Icon name="chevron-right" className="w-3.5 h-3.5" />
                  <span className="capitalize font-bold text-brand-600 text-sm">
                    {appTab === "studentProfile" ? `Student / ${activeStudent.name}` : appTab}
                  </span>
                </div>
              </div>

              {/* Header Right Actions */}
              <div className="flex items-center gap-4">
                
                {/* Global Search trigger */}
                <div className="relative hidden md:block">
                  <input 
                    type="text"
                    placeholder="Search student, counselor, course... (Ctrl+K)"
                    value={globalSearchQuery}
                    onChange={(e) => setGlobalSearchQuery(e.target.value)}
                    className="w-64 bg-slate-100 border border-slate-200 rounded-xl px-4 py-2 pl-9 text-xs focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-sans"
                  />
                  <Icon name="search" className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>

                {/* Quick Add Menu */}
                <div className="relative">
                  <button 
                    onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
                    className="px-3.5 py-2 rounded-xl bg-brand-50 text-brand-700 hover:bg-brand-100 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all border border-brand-300"
                  >
                    <Icon name="plus" className="w-4 h-4" />
                    <span>Quick Add</span>
                    <Icon name="chevron-down" className="w-3.5 h-3.5" />
                  </button>

                  {isQuickAddOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 text-left text-xs font-semibold">
                      <button 
                        onClick={() => { setModalState(p=>({...p, addStudent:true})); setIsQuickAddOpen(false); }}
                        className="w-full px-4 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                      >
                        <Icon name="user-plus" className="w-4 h-4 text-brand-600" />
                        <span>Add Student</span>
                      </button>
                      <button 
                        onClick={() => { setModalState(p=>({...p, addCounselor:true})); setIsQuickAddOpen(false); }}
                        className="w-full px-4 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                      >
                        <Icon name="headphones" className="w-4 h-4 text-navyBrand-500" />
                        <span>Add Counselor</span>
                      </button>
                      <button 
                        onClick={() => { setModalState(p=>({...p, addTrainer:true})); setIsQuickAddOpen(false); }}
                        className="w-full px-4 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                      >
                        <Icon name="user-check" className="w-4 h-4 text-brand-600" />
                        <span>Add Trainer</span>
                      </button>
                      <button 
                        onClick={() => { setModalState(p=>({...p, addCourse:true})); setIsQuickAddOpen(false); }}
                        className="w-full px-4 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                      >
                        <Icon name="book-open" className="w-4 h-4 text-purple-600" />
                        <span>Add Course</span>
                      </button>
                      <div className="my-1 border-t border-slate-100"></div>
                      <button 
                        onClick={() => { setAppTab("enrollmentWizard"); setIsQuickAddOpen(false); }}
                        className="w-full px-4 py-2 hover:bg-slate-50 flex items-center gap-2 text-brand-600 font-bold"
                      >
                        <Icon name="sparkles" className="w-4 h-4 text-brand-600" />
                        <span>Enrollment Wizard</span>
                      </button>
                      <button 
                        onClick={() => { setModalState(p=>({...p, recordPayment:true})); setIsQuickAddOpen(false); }}
                        className="w-full px-4 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                      >
                        <Icon name="credit-card" className="w-4 h-4 text-amber-600" />
                        <span>Record Payment</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Admin avatar */}
                <div className="w-9 h-9 rounded-full bg-brand-500 text-white font-extrabold flex items-center justify-center text-xs shadow-md">
                  AD
                </div>

              </div>

            </header>

            {/* Main Content Dynamic Area */}
            <main className="flex-1 overflow-y-auto p-6 text-left">
              
              {/* DASHBOARD TAB */}
              {appTab === "dashboard" && (
                <div className="space-y-8">
                  
                  {/* Dashboard Header Banner with Angled Badge */}
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <div className="inline-block bg-brand-500 text-white font-extrabold text-xs px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                        UNIQUE ERP Control Console
                      </div>
                      <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Academy Dashboard</h1>
                      <p className="text-xs text-slate-600 mt-0.5">Welcome back! Here's what's happening with your organization today.</p>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setAppTab("enrollmentWizard")}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white gradient-bg shadow-md shadow-brand-500/20 hover:shadow-lg transition-all flex items-center gap-1.5 uppercase tracking-wider"
                      >
                        <Icon name="user-plus" className="w-4 h-4" />
                        <span>New Enrollment</span>
                      </button>
                      <button 
                        onClick={() => setAppTab("reports")}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-navyBrand-500 bg-slate-100 hover:bg-slate-200 transition-all flex items-center gap-1.5 uppercase tracking-wider"
                      >
                        <Icon name="file-text" className="w-4 h-4" />
                        <span>View Reports</span>
                      </button>
                    </div>
                  </div>

                  {/* 8 Statistics Cards Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                    
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-500 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-slate-600 uppercase">Total Students</span>
                        <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                          <Icon name="users" className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-navyBrand-500 font-outfit">{data.stats.totalStudents}</span>
                        <span className="text-xs font-bold text-brand-700 bg-brand-100 px-2 py-0.5 rounded-full">↑ +14%</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-500 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-slate-600 uppercase">Active Students</span>
                        <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                          <Icon name="user-check" className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-navyBrand-500 font-outfit">{data.stats.activeStudents}</span>
                        <span className="text-xs font-bold text-brand-700 bg-brand-100 px-2 py-0.5 rounded-full">↑ +12%</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-500 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-slate-600 uppercase">Total Counselors</span>
                        <div className="w-9 h-9 rounded-xl bg-slate-100 text-navyBrand-500 flex items-center justify-center">
                          <Icon name="headphones" className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-navyBrand-500 font-outfit">{data.stats.totalCounselors}</span>
                        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">Active</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-500 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-slate-600 uppercase">Total Trainers</span>
                        <div className="w-9 h-9 rounded-xl bg-slate-100 text-navyBrand-500 flex items-center justify-center">
                          <Icon name="award" className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-navyBrand-500 font-outfit">{data.stats.totalTrainers}</span>
                        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">Optimal</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-500 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-slate-600 uppercase">Today's Calls</span>
                        <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                          <Icon name="phone-call" className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-navyBrand-500 font-outfit">{data.stats.todaysCalls}</span>
                        <span className="text-xs font-bold text-brand-700 bg-brand-100 px-2 py-0.5 rounded-full">↑ +8%</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-500 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-slate-600 uppercase">Today's Follow-ups</span>
                        <div className="w-9 h-9 rounded-xl bg-slate-100 text-navyBrand-500 flex items-center justify-center">
                          <Icon name="clock" className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-navyBrand-500 font-outfit">{data.stats.todaysFollowups}</span>
                        <span className="text-xs font-bold text-navyBrand-500 bg-slate-100 px-2 py-0.5 rounded-full">On Track</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-500 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-slate-600 uppercase">Today's Admissions</span>
                        <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                          <Icon name="user-check" className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-brand-600 font-outfit">{data.stats.todaysAdmissions}</span>
                        <span className="text-xs font-bold text-brand-700 bg-brand-100 px-2 py-0.5 rounded-full">Target Met</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-500 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-slate-600 uppercase">Pending EMI</span>
                        <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                          <Icon name="alert-circle" className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-amber-600 font-outfit">{data.stats.pendingEmi}</span>
                        <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">Followup</span>
                      </div>
                    </div>

                  </div>

                  {/* Analytics Grid Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* Monthly Enrollment Visualization Chart */}
                    <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <h3 className="text-lg font-extrabold text-navyBrand-500 font-outfit">Student Enrollment & Revenue Overview</h3>
                          <p className="text-xs text-slate-600">Monthly enrollment trends across IT training programs</p>
                        </div>
                        <div className="flex items-center gap-3 text-xs font-semibold">
                          <span className="flex items-center gap-1.5 text-navyBrand-500"><span className="w-3 h-3 rounded-full bg-brand-500"></span> Enrollments</span>
                        </div>
                      </div>

                      {/* Bar Visualization */}
                      <div className="h-64 flex items-end justify-between gap-3 pt-6 border-b border-slate-200 pb-2">
                        {[
                          { m: 'Jan', val: 32, rev: '8.5L' },
                          { m: 'Feb', val: 45, rev: '12L' },
                          { m: 'Mar', val: 54, rev: '14.2L' },
                          { m: 'Apr', val: 48, rev: '13L' },
                          { m: 'May', val: 62, rev: '16.5L' },
                          { m: 'Jun', val: 78, rev: '19.8L' },
                          { m: 'Jul', val: 85, rev: '22L' },
                          { m: 'Aug', val: 92, rev: '24.5L' }
                        ].map((item, idx) => (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative">
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-navyBrand-500 text-white text-[10px] px-2 py-1 rounded shadow pointer-events-none whitespace-nowrap z-10 font-bold">
                              {item.val} Students ({item.rev})
                            </div>
                            <div 
                              className="w-full bg-brand-500 rounded-t-xl transition-all duration-500 hover:bg-brand-600"
                              style={{ height: `${(item.val / 100) * 100}%` }}
                            ></div>
                            <span className="text-xs font-bold text-navyBrand-500">{item.m}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Counselor Performance Quick Widget */}
                    <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-extrabold text-navyBrand-500 font-outfit">Counselor Performance</h3>
                          <button onClick={() => setAppTab("counselors")} className="text-xs text-brand-600 font-bold hover:underline">View All</button>
                        </div>
                        <div className="space-y-4">
                          {data.counselors.slice(0, 4).map((c, i) => {
                            const conversionRate = ((c.admissions / c.calls) * 100).toFixed(1);
                            return (
                              <div key={i} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                                <div className="flex items-center justify-between text-xs font-bold">
                                  <span className="text-navyBrand-500">{c.name}</span>
                                  <span className="text-brand-600">{conversionRate}% Conv.</span>
                                </div>
                                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                  <div className="bg-brand-500 h-full rounded-full" style={{ width: `${Math.min(conversionRate * 3, 100)}%` }}></div>
                                </div>
                                <div className="flex justify-between text-[10px] text-slate-600 font-semibold">
                                  <span>{c.calls} Calls</span>
                                  <span>{c.admissions} Admissions</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Recent Admissions Table */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-extrabold text-navyBrand-500 font-outfit">Recent Admissions</h3>
                        <p className="text-xs text-slate-600">Latest student enrollment activity</p>
                      </div>
                      <button onClick={() => setAppTab("students")} className="text-xs text-brand-600 font-bold hover:underline">Manage All Students →</button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-navyBrand-500 text-white uppercase text-xs font-bold">
                          <tr>
                            <th className="p-3.5 rounded-l-xl">Student ID</th>
                            <th className="p-3.5">Student</th>
                            <th className="p-3.5">Course</th>
                            <th className="p-3.5">Counselor</th>
                            <th className="p-3.5">Trainer</th>
                            <th className="p-3.5">Payment</th>
                            <th className="p-3.5 rounded-r-xl">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.students.slice(0, 5).map(s => (
                            <tr key={s.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => { setSelectedStudentId(s.id); setAppTab("studentProfile"); }}>
                              <td className="p-3.5 font-extrabold text-navyBrand-500">{s.id}</td>
                              <td className="p-3.5 font-bold text-slate-900">{s.name}</td>
                              <td className="p-3.5 text-slate-700">{s.course}</td>
                              <td className="p-3.5 text-slate-600">{s.counselor}</td>
                              <td className="p-3.5 text-slate-600">{s.trainer}</td>
                              <td className="p-3.5">
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${s.paymentMode === 'EMI' ? 'bg-purple-100 text-purple-800' : 'bg-slate-200 text-navyBrand-500'}`}>
                                  {s.paymentMode}
                                </span>
                              </td>
                              <td className="p-3.5">
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                  s.status === 'Active' ? 'bg-brand-100 text-brand-800' :
                                  s.status === 'Completed' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {s.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

              {/* STUDENTS MANAGEMENT TAB */}
              {appTab === "students" && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Student Management</h1>
                      <p className="text-xs text-slate-600 mt-0.5">Manage complete student records, payments, and academic progress.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => showToast("Exported student list to Excel/CSV format.")}
                        className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-navyBrand-500 font-bold text-xs rounded-xl shadow-sm flex items-center gap-2"
                      >
                        <Icon name="download" className="w-4 h-4" />
                        <span>Export CSV</span>
                      </button>
                      <button 
                        onClick={() => setModalState(p => ({ ...p, addStudent: true }))}
                        className="px-4 py-2 font-bold text-white gradient-bg text-xs rounded-xl shadow-md flex items-center gap-2 uppercase tracking-wider"
                      >
                        <Icon name="user-plus" className="w-4 h-4" />
                        <span>Add Student</span>
                      </button>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="w-full md:w-80 relative">
                      <input 
                        type="text" 
                        placeholder="Search student by name, ID or phone..."
                        value={globalSearchQuery}
                        onChange={(e) => setGlobalSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 pl-9 text-xs focus:outline-none focus:border-brand-500 font-sans"
                      />
                      <Icon name="search" className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
                      {['All', 'Active', 'Pending', 'Completed'].map(st => (
                        <button key={st} className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-navyBrand-500">
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-navyBrand-500 text-white uppercase text-xs font-bold">
                          <tr>
                            <th className="p-4">Student ID</th>
                            <th className="p-4">Name</th>
                            <th className="p-4">Mobile</th>
                            <th className="p-4">Course</th>
                            <th className="p-4">Counselor</th>
                            <th className="p-4">Trainer</th>
                            <th className="p-4">Progress</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.students.map(student => (
                            <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-extrabold text-navyBrand-500">{student.id}</td>
                              <td className="p-4 font-bold text-slate-900">{student.name}</td>
                              <td className="p-4 text-xs text-slate-600">{student.mobile}</td>
                              <td className="p-4 text-slate-700">{student.course}</td>
                              <td className="p-4 text-slate-600">{student.counselor}</td>
                              <td className="p-4 text-slate-600">{student.trainer}</td>
                              <td className="p-4 w-36">
                                <div className="space-y-1">
                                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                                    <span>{student.progress}%</span>
                                  </div>
                                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                    <div className="bg-brand-500 h-full rounded-full" style={{ width: `${student.progress}%` }}></div>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                  student.status === 'Active' ? 'bg-brand-100 text-brand-800' :
                                  student.status === 'Completed' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {student.status}
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                <button 
                                  onClick={() => { setSelectedStudentId(student.id); setAppTab("studentProfile"); }}
                                  className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-800 text-xs font-bold rounded-lg transition-colors inline-flex items-center gap-1"
                                >
                                  <span>View Profile</span>
                                  <Icon name="chevron-right" className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

              {/* DETAILED STUDENT PROFILE VIEW */}
              {appTab === "studentProfile" && activeStudent && (
                <div className="space-y-8">
                  <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 rounded-2xl bg-brand-500 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg">
                        {activeStudent.name.split(' ').map(n=>n[0]).join('')}
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h1 className="text-2xl font-bold text-navyBrand-500 font-outfit">{activeStudent.name}</h1>
                          <span className="bg-slate-100 text-navyBrand-500 text-xs font-extrabold px-2.5 py-0.5 rounded-full">{activeStudent.id}</span>
                          <span className="bg-brand-100 text-brand-800 text-xs font-bold px-2.5 py-0.5 rounded-full">{activeStudent.status}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{activeStudent.course} • Enrolled on {activeStudent.enrollmentDate}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setAppTab("students")}
                        className="px-4 py-2 bg-slate-100 text-navyBrand-500 hover:bg-slate-200 font-bold text-xs rounded-xl"
                      >
                        ← Back to Students
                      </button>
                      <button 
                        onClick={() => setModalState(p=>({...p, generateCert:true}))}
                        className="px-4 py-2 font-bold text-white gradient-bg text-xs rounded-xl shadow-md flex items-center gap-1.5 uppercase tracking-wider"
                      >
                        <Icon name="award" className="w-4 h-4" />
                        <span>Manage Certificate</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-4 space-y-6">
                      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                        <h3 className="text-base font-extrabold text-navyBrand-500 font-outfit pb-2 border-b border-slate-100">Personal Information</h3>
                        <div className="space-y-3 text-xs">
                          <div>
                            <span className="text-slate-600 block">Email Address</span>
                            <span className="font-bold text-slate-900">{activeStudent.email}</span>
                          </div>
                          <div>
                            <span className="text-slate-600 block">Mobile Number</span>
                            <span className="font-bold text-slate-900">{activeStudent.mobile}</span>
                          </div>
                          <div>
                            <span className="text-slate-600 block">Assigned Counselor</span>
                            <span className="font-bold text-slate-900">{activeStudent.counselor}</span>
                          </div>
                          <div>
                            <span className="text-slate-600 block">Assigned Trainer</span>
                            <span className="font-bold text-slate-900">{activeStudent.trainer}</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                        <h3 className="text-base font-extrabold text-navyBrand-500 font-outfit pb-2 border-b border-slate-100">Fee & Payment Summary</h3>
                        <div className="space-y-3 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-600">Total Course Fee:</span>
                            <span className="font-extrabold text-navyBrand-500">₹{activeStudent.totalFee.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-600">Amount Paid:</span>
                            <span className="font-extrabold text-brand-600">₹{activeStudent.paidFee.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-600">Remaining Balance:</span>
                            <span className="font-extrabold text-amber-600">₹{activeStudent.remainingFee.toLocaleString()}</span>
                          </div>
                          <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                            <span className="text-slate-600">Payment Mode:</span>
                            <span className="font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded text-[11px]">{activeStudent.paymentMode}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-8 space-y-6">
                      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-base font-extrabold text-navyBrand-500 font-outfit">Course Modules Progress</h3>
                            <p className="text-xs text-slate-600 font-semibold">Overall Course Completion: {activeStudent.progress}%</p>
                          </div>
                          <div className="w-24 bg-slate-200 h-3 rounded-full overflow-hidden">
                            <div className="bg-brand-500 h-full rounded-full" style={{ width: `${activeStudent.progress}%` }}></div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {activeStudent.modules.map(mod => (
                            <div key={mod.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                              <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-navyBrand-500 font-bold text-white flex items-center justify-center text-[10px]">{mod.id}</span>
                                <span className="font-bold text-slate-900">{mod.name}</span>
                              </div>
                              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                                mod.status === 'Completed' ? 'bg-brand-100 text-brand-800' :
                                mod.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-600'
                              }`}>
                                {mod.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                          <span className="font-bold text-navyBrand-500 text-sm block">Final Examination</span>
                          <div className="flex justify-between">
                            <span className="text-slate-600">Marks Scored:</span>
                            <span className="font-extrabold text-slate-900">{activeStudent.examMarks} / 100</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-600">Result:</span>
                            <span className="px-2.5 py-0.5 rounded font-extrabold bg-brand-100 text-brand-800">{activeStudent.examResult}</span>
                          </div>
                        </div>

                        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                          <span className="font-bold text-navyBrand-500 text-sm block">Certificate Diploma</span>
                          <div className="flex justify-between">
                            <span className="text-slate-600">Status:</span>
                            <span className="font-extrabold text-brand-600">{activeStudent.certificateStatus}</span>
                          </div>
                          <button 
                            onClick={() => {
                              setModalState(p => ({
                                ...p,
                                previewCert: true,
                                certData: {
                                  studentName: activeStudent.name,
                                  courseName: activeStudent.course,
                                  certificateId: activeStudent.certificateId || "CERT-2026-881",
                                  issueDate: "2026-08-17"
                                }
                              }));
                            }}
                            className="w-full py-2 bg-navyBrand-500 text-white font-bold rounded-xl text-xs hover:bg-navyBrand-600 transition-colors flex items-center justify-center gap-1.5 uppercase tracking-wider"
                          >
                            <Icon name="eye" className="w-4 h-4 text-brand-400" />
                            <span>Preview Certificate</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* OTHER ERP TABS (Counselors, Trainers, Courses, Wizard, Followups, Fees, Exams, Certs, Reports, Settings) */}
              {appTab === "counselors" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Counselor Management</h1>
                      <p className="text-xs text-slate-600">Track admissions, conversion rates, and counselor calling performance.</p>
                    </div>
                    <button 
                      onClick={() => setModalState(p => ({ ...p, addCounselor: true }))}
                      className="px-4 py-2 font-bold text-white gradient-bg text-xs rounded-xl shadow-md flex items-center gap-2 uppercase tracking-wider"
                    >
                      <Icon name="user-plus" className="w-4 h-4" />
                      <span>Add Counselor</span>
                    </button>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-navyBrand-500 text-white uppercase text-xs font-bold">
                          <tr>
                            <th className="p-4">Counselor ID</th>
                            <th className="p-4">Name</th>
                            <th className="p-4">Calls Made</th>
                            <th className="p-4">Follow-ups</th>
                            <th className="p-4">Admissions</th>
                            <th className="p-4">Revenue Generated</th>
                            <th className="p-4">Conversion Rate</th>
                            <th className="p-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.counselors.map(counselor => {
                            const convRate = ((counselor.admissions / counselor.calls) * 100).toFixed(1);
                            return (
                              <tr key={counselor.id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-4 font-extrabold text-navyBrand-500">{counselor.id}</td>
                                <td className="p-4 font-bold text-slate-900">{counselor.name}</td>
                                <td className="p-4 text-slate-700">{counselor.calls}</td>
                                <td className="p-4 text-slate-700">{counselor.followups}</td>
                                <td className="p-4 font-extrabold text-brand-600">{counselor.admissions}</td>
                                <td className="p-4 font-extrabold text-navyBrand-500">₹{counselor.revenue.toLocaleString()}</td>
                                <td className="p-4">
                                  <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-brand-100 text-brand-800">
                                    {convRate}%
                                  </span>
                                </td>
                                <td className="p-4">
                                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-brand-100 text-brand-800">
                                    {counselor.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {appTab === "trainers" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Trainer Management</h1>
                      <p className="text-xs text-slate-600">Monitor instructor workload, subjects taught, and average progress of assigned batches.</p>
                    </div>
                    <button 
                      onClick={() => setModalState(p => ({ ...p, addTrainer: true }))}
                      className="px-4 py-2 font-bold text-white gradient-bg text-xs rounded-xl shadow-md flex items-center gap-2 uppercase tracking-wider"
                    >
                      <Icon name="user-plus" className="w-4 h-4" />
                      <span>Add Trainer</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {data.trainers.map(trainer => (
                      <div key={trainer.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 text-left">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-navyBrand-500 text-brand-400 font-extrabold flex items-center justify-center text-lg">
                            {trainer.name.split(' ').map(n=>n[0]).join('')}
                          </div>
                          <div>
                            <h3 className="font-bold text-navyBrand-500 font-outfit text-base">{trainer.name}</h3>
                            <span className="text-xs text-slate-500 font-semibold">{trainer.subject}</span>
                          </div>
                        </div>

                        <div className="space-y-2 text-xs border-t border-b border-slate-100 py-3">
                          <div className="flex justify-between">
                            <span className="text-slate-600">Assigned Students:</span>
                            <span className="font-bold text-navyBrand-500">{trainer.studentsAssigned}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-600">Average Progress:</span>
                            <span className="font-extrabold text-brand-600">{trainer.avgProgress}%</span>
                          </div>
                        </div>

                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div className="bg-brand-500 h-full rounded-full" style={{ width: `${trainer.avgProgress}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {appTab === "courses" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Course Management</h1>
                      <p className="text-xs text-slate-600">Manage professional tech courses, module breakdown, fees, and student enrollment.</p>
                    </div>
                    <button 
                      onClick={() => setModalState(p => ({ ...p, addCourse: true }))}
                      className="px-4 py-2 font-bold text-white gradient-bg text-xs rounded-xl shadow-md flex items-center gap-2 uppercase tracking-wider"
                    >
                      <Icon name="plus" className="w-4 h-4" />
                      <span>Add Course</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {data.courses.map(course => (
                      <div key={course.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 text-left">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider bg-brand-100 text-brand-800 px-3 py-1 rounded-full">{course.category}</span>
                          <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">{course.status}</span>
                        </div>

                        <h3 className="text-xl font-extrabold text-navyBrand-500 font-outfit">{course.name}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed font-sans">{course.description}</p>

                        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
                          <div>
                            <span className="text-slate-500 block">Duration</span>
                            <span className="font-bold text-navyBrand-500">{course.duration}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Total Fee</span>
                            <span className="font-extrabold text-brand-600">₹{course.fee.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {appTab === "enrollmentWizard" && (
                <div className="max-w-4xl mx-auto space-y-8">
                  <div className="text-center space-y-2">
                    <h1 className="text-3xl font-extrabold text-navyBrand-500 font-outfit">Student Enrollment Wizard</h1>
                    <p className="text-xs text-slate-600">Complete 6-step automated student onboarding process.</p>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex justify-between items-center text-xs font-bold text-navyBrand-500 overflow-x-auto">
                    {['Student Details', 'Select Course', 'Assign Counselor', 'Assign Trainer', 'Payment Setup', 'Review & Confirm'].map((step, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${idx === 0 ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          {idx + 1}
                        </div>
                        <span className="hidden md:inline">{step}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 text-left">
                    <h3 className="text-lg font-bold text-navyBrand-500 font-outfit border-b border-slate-100 pb-3">Step 1: Student Information</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Full Student Name</label>
                        <input type="text" placeholder="e.g. Aman Sharma" className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-500 bg-slate-50" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                        <input type="email" placeholder="e.g. aman@gmail.com" className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-500 bg-slate-50" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Mobile Number</label>
                        <input type="text" placeholder="+91 98765 43210" className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-500 bg-slate-50" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Select Course</label>
                        <select className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-500 bg-slate-50">
                          {data.courses.map(c => <option key={c.id}>{c.name} - ₹{c.fee}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <button 
                        onClick={() => showToast("Enrollment Created Successfully! Student record generated.")}
                        className="px-8 py-3.5 font-bold text-white gradient-bg text-xs rounded-xl shadow-lg uppercase tracking-wider"
                      >
                        Submit & Complete Enrollment
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {appTab === "followups" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Follow-up Management (CRM)</h1>
                    <p className="text-xs text-slate-600">Track counselor lead calls, feedback status tags, and upcoming callback dates.</p>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-navyBrand-500 text-white uppercase text-xs font-bold">
                          <tr>
                            <th className="p-4">Follow-up ID</th>
                            <th className="p-4">Student</th>
                            <th className="p-4">Counselor</th>
                            <th className="p-4">Call Date</th>
                            <th className="p-4">Duration</th>
                            <th className="p-4">Feedback Tag</th>
                            <th className="p-4">Next Follow-up</th>
                            <th className="p-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.followups.map(flp => (
                            <tr key={flp.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-extrabold text-navyBrand-500">{flp.id}</td>
                              <td className="p-4 font-bold text-slate-900">{flp.studentName}</td>
                              <td className="p-4 text-slate-600">{flp.counselorName}</td>
                              <td className="p-4 text-xs text-slate-600">{flp.callDate}</td>
                              <td className="p-4 text-xs text-slate-600">{flp.duration}</td>
                              <td className="p-4">
                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-brand-100 text-brand-800">
                                  {flp.feedback}
                                </span>
                              </td>
                              <td className="p-4 text-xs font-bold text-slate-800">{flp.nextFollowupDate}</td>
                              <td className="p-4">
                                <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-slate-100 text-navyBrand-500">{flp.status}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {appTab === "feeEmi" && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Fee & EMI Financial Management</h1>
                      <p className="text-xs text-slate-600">Financial revenue breakdown, outstanding balances, and installment collections.</p>
                    </div>
                    <button 
                      onClick={() => setModalState(p => ({ ...p, recordPayment: true }))}
                      className="px-4 py-2 font-bold text-white gradient-bg text-xs rounded-xl shadow-md flex items-center gap-2 uppercase tracking-wider"
                    >
                      <Icon name="credit-card" className="w-4 h-4" />
                      <span>Record Payment</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-xs text-slate-500 font-bold block uppercase">Total Revenue</span>
                      <span className="text-2xl font-extrabold text-navyBrand-500 font-outfit">₹1.25 Cr</span>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-xs text-slate-500 font-bold block uppercase">Collected Amount</span>
                      <span className="text-2xl font-extrabold text-brand-600 font-outfit">₹95 Lakh</span>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-xs text-slate-500 font-bold block uppercase">Outstanding</span>
                      <span className="text-2xl font-extrabold text-amber-600 font-outfit">₹30 Lakh</span>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-xs text-slate-500 font-bold block uppercase">Pending EMI</span>
                      <span className="text-2xl font-extrabold text-navyBrand-500 font-outfit">34</span>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-xs text-slate-500 font-bold block uppercase">Overdue</span>
                      <span className="text-2xl font-extrabold text-red-600 font-outfit">6</span>
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-navyBrand-500 text-white uppercase text-xs font-bold">
                          <tr>
                            <th className="p-4">Receipt ID</th>
                            <th className="p-4">Student</th>
                            <th className="p-4">Course</th>
                            <th className="p-4">EMI #</th>
                            <th className="p-4">Amount</th>
                            <th className="p-4">Due Date</th>
                            <th className="p-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.emiPayments.map(emi => (
                            <tr key={emi.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-extrabold text-navyBrand-500">{emi.id}</td>
                              <td className="p-4 font-bold text-slate-900">{emi.studentName}</td>
                              <td className="p-4 text-slate-600">{emi.courseName}</td>
                              <td className="p-4 text-slate-700 font-semibold">EMI #{emi.emiNumber}</td>
                              <td className="p-4 font-extrabold text-slate-900">₹{emi.amount.toLocaleString()}</td>
                              <td className="p-4 text-xs text-slate-600">{emi.dueDate}</td>
                              <td className="p-4">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                  emi.status === 'Paid' ? 'bg-brand-100 text-brand-800' :
                                  emi.status === 'Overdue' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {emi.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {appTab === "courseProgress" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Course Progress Tracking</h1>
                    <p className="text-xs text-slate-600">Track student module completion pace and highlight behind-schedule learners.</p>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-navyBrand-500 text-white uppercase text-xs font-bold">
                          <tr>
                            <th className="p-4">Student</th>
                            <th className="p-4">Course</th>
                            <th className="p-4">Trainer</th>
                            <th className="p-4">Modules Completed</th>
                            <th className="p-4">Progress Bar</th>
                            <th className="p-4">Schedule Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.students.map(s => (
                            <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-bold text-slate-900">{s.name}</td>
                              <td className="p-4 text-slate-600">{s.course}</td>
                              <td className="p-4 text-slate-600">{s.trainer}</td>
                              <td className="p-4 text-xs font-extrabold text-slate-700">{s.modules.filter(m=>m.status==='Completed').length} / {s.modules.length} Modules</td>
                              <td className="p-4 w-48">
                                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                  <div className="bg-brand-500 h-full rounded-full" style={{ width: `${s.progress}%` }}></div>
                                </div>
                              </td>
                              <td className="p-4">
                                <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                                  s.progress >= 60 ? 'bg-brand-100 text-brand-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {s.progress >= 60 ? 'On Schedule' : 'Behind Schedule'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {appTab === "examination" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Examination Management</h1>
                    <p className="text-xs text-slate-600">Record exam marks, manage test schedules, and evaluate results.</p>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-navyBrand-500 text-white uppercase text-xs font-bold">
                          <tr>
                            <th className="p-4">Exam ID</th>
                            <th className="p-4">Student</th>
                            <th className="p-4">Course</th>
                            <th className="p-4">Exam Date</th>
                            <th className="p-4">Marks</th>
                            <th className="p-4">Result</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.examinations.map(ex => (
                            <tr key={ex.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-extrabold text-navyBrand-500">{ex.id}</td>
                              <td className="p-4 font-bold text-slate-900">{ex.studentName}</td>
                              <td className="p-4 text-slate-600">{ex.courseName}</td>
                              <td className="p-4 text-xs text-slate-600">{ex.examDate}</td>
                              <td className="p-4 font-extrabold text-slate-900">{ex.marks} / {ex.totalMarks}</td>
                              <td className="p-4">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                  ex.result === 'Pass' ? 'bg-brand-100 text-brand-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {ex.result}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {appTab === "certificates" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Certificate Management</h1>
                    <p className="text-xs text-slate-600">Verify completion rules and issue official graduation certificates.</p>
                  </div>

                  <div className="bg-brand-50 border border-brand-300 p-4 rounded-2xl text-xs text-brand-900 flex items-center gap-3">
                    <Icon name="shield-alert" className="w-5 h-5 text-brand-600 shrink-0" />
                    <span><strong>Validation Rule:</strong> Certificates can only be generated if the student has completed 100% of course modules AND scored a PASS result in their examination.</span>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-navyBrand-500 text-white uppercase text-xs font-bold">
                          <tr>
                            <th className="p-4">Certificate ID</th>
                            <th className="p-4">Student</th>
                            <th className="p-4">Course</th>
                            <th className="p-4">Exam Result</th>
                            <th className="p-4">Issue Date</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.certificates.map(cert => (
                            <tr key={cert.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-extrabold text-navyBrand-500">{cert.certificateId}</td>
                              <td className="p-4 font-bold text-slate-900">{cert.studentName}</td>
                              <td className="p-4 text-slate-600">{cert.courseName}</td>
                              <td className="p-4 font-extrabold text-brand-600">{cert.examResult} ({cert.marks}%)</td>
                              <td className="p-4 text-xs text-slate-600">{cert.issueDate}</td>
                              <td className="p-4">
                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-brand-100 text-brand-800">
                                  {cert.status}
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                <button 
                                  onClick={() => {
                                    setModalState(p => ({
                                      ...p,
                                      previewCert: true,
                                      certData: {
                                        studentName: cert.studentName,
                                        courseName: cert.courseName,
                                        certificateId: cert.certificateId,
                                        issueDate: cert.issueDate
                                      }
                                    }));
                                  }}
                                  className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-800 font-bold text-xs rounded-lg transition-colors inline-flex items-center gap-1"
                                >
                                  <Icon name="eye" className="w-3.5 h-3.5" />
                                  <span>Preview Diploma</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {appTab === "reports" && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">Reports & Executive Analytics</h1>
                      <p className="text-xs text-slate-600">Exportable performance reports across students, counselors, trainers, and finances.</p>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => showToast("Exporting comprehensive PDF report...")}
                        className="px-4 py-2 bg-white border border-slate-300 text-navyBrand-500 font-bold text-xs rounded-xl shadow-sm hover:bg-slate-50 flex items-center gap-1.5"
                      >
                        <Icon name="file-text" className="w-4 h-4" />
                        <span>Export PDF</span>
                      </button>
                      <button 
                        onClick={() => window.print()}
                        className="px-4 py-2 font-bold text-white gradient-bg text-xs rounded-xl shadow-md flex items-center gap-1.5 uppercase tracking-wider"
                      >
                        <Icon name="printer" className="w-4 h-4" />
                        <span>Print Report</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 text-left">
                      <h3 className="text-lg font-extrabold text-navyBrand-500 font-outfit">Counselor Conversion Matrix</h3>
                      <div className="space-y-3">
                        {data.counselors.map(c => (
                          <div key={c.id} className="p-3 bg-slate-50 rounded-xl flex justify-between items-center text-xs font-semibold">
                            <span className="text-navyBrand-500 font-bold">{c.name}</span>
                            <span className="text-brand-600 font-extrabold">{((c.admissions / c.calls)*100).toFixed(1)}% Conversion ({c.admissions} Admits)</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 text-left">
                      <h3 className="text-lg font-extrabold text-navyBrand-500 font-outfit">Financial Collection Summary</h3>
                      <div className="space-y-3 text-xs font-semibold">
                        <div className="p-3 bg-slate-50 rounded-xl flex justify-between">
                          <span className="text-slate-600">Total Enrolled Revenue:</span>
                          <span className="font-extrabold text-navyBrand-500">₹1,25,00,000</span>
                        </div>
                        <div className="p-3 bg-brand-50 rounded-xl flex justify-between">
                          <span className="text-brand-900">Total Cash Collected:</span>
                          <span className="font-extrabold text-brand-700">₹95,00,000</span>
                        </div>
                        <div className="p-3 bg-amber-50 rounded-xl flex justify-between">
                          <span className="text-amber-900">Pending EMI Receivables:</span>
                          <span className="font-extrabold text-amber-700">₹30,00,000</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {appTab === "settings" && (
                <div className="max-w-3xl space-y-6 text-left">
                  <div>
                    <h1 className="text-2xl font-extrabold text-navyBrand-500 font-outfit">System Settings</h1>
                    <p className="text-xs text-slate-600">Configure organization branding, notification preferences, and user roles.</p>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6 text-xs font-semibold">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Organization Name</label>
                      <input type="text" defaultValue="UNIQUE ERP IT Training Academy" className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-navyBrand-500" />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Contact Support Email</label>
                      <input type="email" defaultValue="info@uniqueerp.com" className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-navyBrand-500" />
                    </div>

                    <div className="pt-4">
                      <button 
                        onClick={() => showToast("Settings updated successfully.")}
                        className="px-6 py-3 font-bold text-white gradient-bg rounded-xl shadow-md uppercase tracking-wider"
                      >
                        Save Settings
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </main>

          </div>

        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 4. MODALS & POPUPS */}
      {/* ------------------------------------------------------------- */}
      {modalState.addStudent && (
        <div className="fixed inset-0 z-50 bg-navyBrand-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-navyBrand-500 font-outfit">Add New Student</h3>
              <button onClick={() => setModalState(p=>({...p, addStudent:false}))} className="text-slate-400 hover:text-slate-600">
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              setModalState(p=>({...p, addStudent:false}));
              showToast("New student added successfully!");
            }} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Student Full Name</label>
                <input type="text" required placeholder="e.g. Rahul Verma" className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-brand-500" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mobile Number</label>
                <input type="text" required placeholder="+91 98765 00000" className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-brand-500" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Course</label>
                <select className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50">
                  {data.courses.map(c => <option key={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button type="button" onClick={() => setModalState(p=>({...p, addStudent:false}))} className="px-4 py-2 bg-slate-100 rounded-xl font-bold text-slate-700">Cancel</button>
                <button type="submit" className="px-5 py-2 font-bold text-white gradient-bg rounded-xl shadow-md uppercase tracking-wider">Add Student</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Diploma Certificate Preview Modal */}
      {modalState.previewCert && modalState.certData && (
        <div className="fixed inset-0 z-50 bg-navyBrand-900/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl p-8 space-y-6 text-center relative border-8 border-navyBrand-500" id="printable-certificate">
            
            <button 
              onClick={() => setModalState(p=>({...p, previewCert:false}))}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 print:hidden"
            >
              <Icon name="x" className="w-6 h-6" />
            </button>

            <div className="p-8 border-4 border-dashed border-brand-500 space-y-6 bg-brand-50/20">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-500 flex items-center justify-center text-white font-bold text-2xl shadow-xl">
                <Icon name="award" className="w-10 h-10 text-white" />
              </div>

              <h2 className="text-xs uppercase font-extrabold tracking-widest text-navyBrand-500">UNIQUE ERP IT Training Academy</h2>
              <h1 className="text-3xl font-extrabold font-outfit text-slate-900">Certificate of Completion</h1>
              <p className="text-xs text-slate-600 italic">This is proudly presented to</p>

              <div className="text-3xl font-extrabold font-outfit text-brand-600 py-1 border-b-2 border-slate-300 inline-block px-8">
                {modalState.certData.studentName}
              </div>

              <p className="text-xs text-slate-700 leading-relaxed max-w-lg mx-auto font-sans">
                for successfully completing all module requirements and passing the formal examination for the professional IT training course in <strong className="text-slate-900">{modalState.certData.courseName}</strong>.
              </p>

              <div className="pt-8 flex justify-between items-end text-xs text-slate-600">
                <div className="text-left">
                  <span className="block font-bold text-slate-900">{modalState.certData.issueDate}</span>
                  <span className="text-[10px] text-slate-400">Date of Issuance</span>
                </div>
                <div>
                  <div className="w-14 h-14 rounded-full bg-brand-500 text-white font-extrabold flex items-center justify-center mx-auto shadow-md text-[10px]">
                    VERIFIED
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">ID: {modalState.certData.certificateId}</span>
                </div>
                <div className="text-right">
                  <span className="block font-bold text-slate-900 border-b border-slate-400 pb-1">Academic Director</span>
                  <span className="text-[10px] text-slate-400">UNIQUE ERP Academy</span>
                </div>
              </div>
            </div>

            <div className="flex justify-center gap-4 print:hidden">
              <button 
                onClick={() => window.print()}
                className="px-6 py-2.5 font-bold text-white gradient-bg rounded-xl shadow-md flex items-center gap-2 uppercase tracking-wider"
              >
                <Icon name="printer" className="w-4 h-4" />
                <span>Print Certificate / Download PDF</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Toast popup */}
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />

    </div>
  );
}

// Render React App
const rootElement = document.getElementById("root");
const root = ReactDOM.createRoot(rootElement);
root.render(<App />);
