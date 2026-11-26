"use client";
import { useState, useRef, useEffect } from "react";

type Msg = { from: "user" | "bot"; text: string };

function getBotReply(q: string): string {
  const t = q.toLowerCase();
  if (t.includes("spin") || t.includes("circle") || t.includes("turn")) return "If your robot spins in circles, one motor is likely reversed or the encoder wiring is swapped. Test: Run both motors at 50% and check direction. Fix: Swap motor wires and re-calibrate the encoder. Want me to book a free audit for this?";
  if (t.includes("sensor") || t.includes("zero") || t.includes("ultrasonic") || t.includes("reads 0")) return "Sensor reads zero usually means no power or a loose signal wire. Test: Check 5V and GND with a multimeter and read the serial value. Fix: Reseat the connector and check the power rail.";
  if (t.includes("servo") || t.includes("jitter") || t.includes("shake") || t.includes("vibrat")) return "Servo jitter is usually noisy power or unstable PWM. Test: Check servo signal with a stable 50Hz test. Fix: Add a capacitor, separate servo power, and tune PWM.";
  if (t.includes("stop") || t.includes("battery") || t.includes("random") || t.includes("shut")) return "Random stops are usually battery sag or a loose battery connector. Test: Log battery voltage under load for 60 seconds. Fix: Replace the connector and add a battery monitor.";
  if (t.includes("price") || t.includes("cost") || t.includes("plan") || t.includes("maintenance")) return "Our plans: Essential $199/mo for quarterly checks, Professional $499/mo for monthly checks + priority debugging, Enterprise custom for 24/7 monitoring. Professional is most popular for Week 8 type projects.";
  if (t.includes("service") || t.includes("what do you do") || t.includes("offer")) return "We do 4 things: 1. Integrated Robotics Development, 2. Diagnostics & Troubleshooting, 3. Debugging & Optimization, 4. Maintenance & Support. Tell me your robot type and issue, I will suggest the right service.";
  if (t.includes("audit") || t.includes("book") || t.includes("contact") || t.includes("human")) return "You can book a System Audit from the Contact page. Share your robot type and issue, our team will contact you within 24 hours.";
  if (t.includes("hi") || t.includes("hello") || t.includes("hey")) return "Hi! I am RoboFix AI. Ask me about a robot fault, pricing, or services. Try: My robot spins in circles, or What are your plans?";
  return "I can help with robot faults, services, pricing, and audits. Try one: My sensor reads zero, My servo jitters, What are your maintenance plans, How do I book an audit?";
}

const symptoms: Record<string, { cause: string; test: string; fix: string }> = {
  spins: { cause: "One motor reversed or encoder wiring swapped", test: "Run both motors at 50% and check wheel direction", fix: "Swap motor wires and re-calibrate encoder" },
  zero: { cause: "Sensor not powered or signal wire loose", test: "Check 5V and GND with multimeter, read serial value", fix: "Reseat connector and check power rail" },
  jitter: { cause: "Noisy power or unstable PWM signal", test: "Check servo signal with stable 50Hz test", fix: "Add capacitor, separate power, tune PWM" },
  stops: { cause: "Battery sag or loose battery connector", test: "Log battery voltage under load for 60 seconds", fix: "Replace connector, add battery monitor" },
};

const tabs = [
  { id: "home", label: "Home" },
  { id: "services", label: "Services" },
  { id: "process", label: "Process" },
  { id: "health", label: "Health Check" },
  { id: "projects", label: "Projects" },
  { id: "why", label: "Why Us" },
  { id: "plans", label: "Plans" },
  { id: "faq", label: "FAQ" },
  { id: "contact", label: "Contact" },
];

const servicesData = [
  { t: "Integrated Robotics Development", d: "Complete design from sensors to controller to actuators, AI logic and IoT. One system, fully tested.", icon: "◈", includes: ["Requirements + system architecture", "Sensor + controller + actuator integration", "AI logic + IoT dashboard", "Testing + documentation"], deliverables: "Working prototype, wiring diagram, source code, test report", time: "2 - 6 weeks", price: "From $1,499" },
  { t: "Diagnostics & Troubleshooting", d: "Structured fault isolation for sensors, motors, controllers and software. No guessing.", icon: "◎", includes: ["Symptom logging", "Fault isolation step by step", "Hardware + software tests", "Fix + verification"], deliverables: "Diagnosis report, fix log, test proof", time: "1 - 3 days", price: "From $99 / diagnostic" },
  { t: "Debugging & Optimization", d: "Code debugging, PID tuning, sensor calibration and performance tuning for stable operation.", icon: "⬢", includes: ["Code review", "PID tuning", "Sensor calibration", "Performance tuning"], deliverables: "Optimized code, calibration data, before / after report", time: "3 - 7 days", price: "From $249" },
  { t: "Maintenance & Support", d: "Preventive maintenance, health checks, documentation and long-term support.", icon: "✓", includes: ["Preventive checks", "Health monitoring", "Priority debugging", "Documentation updates"], deliverables: "Monthly health report, fault log, support SLA", time: "Ongoing", price: "$199/mo onwards" },
];

const projectsData = [
  { t: "Obstacle Avoider for Warehouse", p: "Frequent collisions and manual supervision", s: "Ultrasonic + controller + motor system with AI logic", o: "Downtime reduced, safe navigation", tag: "WAREHOUSE", duration: "3 weeks", tech: "【entity-Arduino¦canonical_name=Arduino】 / ESP32, Ultrasonic, DC Motors", results: ["40% less downtime", "Zero collisions in test run", "Auto stop in 0.4 sec"], detail: "Warehouse needed a robot that could move safely between racks without hitting stock. We built a complete avoider with front + side sensors, speed control, and emergency stop." },
  { t: "Pick & Place Arm for Assembly", p: "Slow, inconsistent manual placement", s: "Servo arm + sensor feedback + calibrated motion", o: "Accuracy improved, repeatable cycle", tag: "ASSEMBLY", duration: "4 weeks", tech: "ESP32, Servos, Line + Color Sensor", results: ["98.5% placement accuracy", "Cycle time 6 sec", "Repeatable for 8 hours"], detail: "Assembly line needed consistent placement. We built a 4-DOF arm with calibrated servo angles, sensor feedback, and a simple teach mode for new positions." },
  { t: "Smart Patrol Bot for Facility", p: "Manual night checks were slow", s: "Patrol bot + camera + IoT dashboard", o: "Manual checks reduced, live monitoring", tag: "FACILITY", duration: "5 weeks", tech: "【entity-Raspberry Pi¦canonical_name=Raspberry Pi】, Camera, IoT Dashboard", results: ["70% less manual checks", "Live video + alerts", "Night patrol automated"], detail: "Facility needed night patrol without a person walking every hour. We built a patrol bot that follows a route, streams video, and sends an alert if motion is detected." },
];

const processData = [
  { title: "Diagnose Requirements", desc: "Understand use case and constraints", tasks: ["Understand use case", "List sensors, motors, power", "Define success criteria"], output: "Requirements document" },
  { title: "Design System", desc: "Design, build and validate", tasks: ["System architecture", "Wiring diagram", "Component selection"], output: "Design + wiring diagram" },
  { title: "Integrate Hardware + Software", desc: "Design, build and validate", tasks: ["Wire sensors + actuators", "Write controller code", "Connect AI + IoT"], output: "Working integrated system" },
  { title: "Test & Debug", desc: "Test, log faults, fix and verify", tasks: ["Run functional tests", "Log faults", "Fix and re-test"], output: "Test report + fix log" },
  { title: "Deploy", desc: "Design, build and validate", tasks: ["Install on site", "Calibrate in real environment", "Train user"], output: "Deployed system + manual" },
  { title: "Optimize & Maintain", desc: "Monitor, tune and support", tasks: ["Monitor performance", "Tune PID / calibration", "Preventive maintenance"], output: "Monthly health report" },
];

const whyData = [
  { t: "Structured Diagnostics", d: "Every fault logged and verified", detail: "We never guess. Every fault is logged with symptom, cause, test, and fix. You get a full report so the same fault does not come back." },
  { t: "Full Documentation", d: "Wiring, code, tests, fixes", detail: "You get wiring diagrams, code with comments, test results, and fix logs. Anyone can maintain your system later." },
  { t: "Real Testing", d: "Load, battery and stress tests", detail: "We test with real load, real battery, and long runs. Not just a 10 second demo. We test for 2+ hours continuously." },
  { t: "Long-term Support", d: "Maintenance, not one-time build", detail: "After delivery we stay with you. Monthly checks, priority debugging, and updates when you add new features." },
];

export default function Home() {
  const [page, setPage] = useState("home");
  const [symptom, setSymptom] = useState("spins");
  const [plan, setPlan] = useState("Professional");
  const [sent, setSent] = useState(false);
  const [faq, setFaq] = useState<number | null>(0);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [selectedStep, setSelectedStep] = useState<number | null>(0);
  const [selectedWhy, setSelectedWhy] = useState<number | null>(null);

  // Contact form - realistic
  const [cName, setCName] = useState("");
  const [cCompany, setCCompany] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cRobot, setCRobot] = useState("Obstacle Avoider");
  const [cMsg, setCMsg] = useState("");
  const [cService, setCService] = useState("Integrated Robotics Development");
  const [cPlan, setCPlan] = useState("Professional");

  const go = (p: string) => { setPage(p); window.scrollTo({ top: 0 }); };

  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([{ from: "bot", text: "Hi, I am RoboFix AI. I can diagnose robot faults, explain services and pricing, and help you book an audit. What is your robot doing?" }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => { chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" }); }, [messages, typing]);

  const sendChat = (text?: string) => {
    const q = (text ?? input).trim();
    if (!q) return;
    setMessages((m) => [...m, { from: "user", text: q }]);
    setInput("");
    setTyping(true);
    const lower = q.toLowerCase();
    let navPage = "";
    let navReply = "";
    if (lower.includes("book") || lower.includes("audit") || lower.includes("contact")) { navPage = "contact"; navReply = "Opening Contact page for you. Fill the form and we will reply within 24 hours."; }
    else if (lower.includes("service")) { navPage = "services"; navReply = "Opening Services page. Click Learn more on any service to see full details."; }
    else if (lower.includes("plan") || lower.includes("price") || lower.includes("pricing")) { navPage = "plans"; navReply = "Opening Plans page. Professional at $499/mo is most popular."; }
    else if (lower.includes("project")) { navPage = "projects"; navReply = "Opening Projects page. Click any project to see the full case study."; }
    else if (lower.includes("process") || lower.includes("how")) { navPage = "process"; navReply = "Opening Process page. Click any step to see tasks and output."; }
    else if (lower.includes("health") || lower.includes("diagnos")) { navPage = "health"; navReply = "Opening Health Check. Select your symptom to see cause, test, and fix."; }
    else if (lower.includes("faq") || lower.includes("question")) { navPage = "faq"; navReply = "Opening FAQ page."; }

    setTimeout(() => {
      if (navPage) { go(navPage); setMessages((m) => [...m, { from: "bot", text: navReply }]); }
      else { setMessages((m) => [...m, { from: "bot", text: getBotReply(q) }]); }
      setTyping(false);
    }, 700);
  };

  const faqs = [
    { q: "What does an integrated robotics project include?", a: "Sensors, controller, actuators, AI logic and IoT dashboard, all working together as one system. We design, integrate, test and document the full system." },
    { q: "How do you troubleshoot a broken robot?", a: "We follow a structured flow: Observe symptom, isolate cause, run a test, apply fix, verify. Every fix is logged so the same fault does not return." },
    { q: "Do you work with 【entity-Arduino¦canonical_name=Arduino】, ESP32 and 【entity-Raspberry Pi¦canonical_name=Raspberry Pi】?", a: "Yes. We work with 【entity-Arduino Uno¦canonical_name=Arduino】, ESP32, and 【entity-Raspberry Pi¦canonical_name=Raspberry Pi】, plus common sensors, servos, DC motors, and ultrasonic and line sensors." },
    { q: "How fast is support?", a: "Professional plan gets priority debugging within 24 hours. Enterprise gets 24/7 monitoring and a custom SLA." },
  ];

  return (
    <div className="min-h-screen bg-white text-black">
      <button onClick={() => go("contact")} className="w-full bg-black text-white text-xs text-center py-2 px-4">Integrated Robotics • Diagnostics • Optimization • Maintenance — Request a free System Audit → Click here</button>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <button onClick={() => go("home")} className="font-bold text-xl tracking-tight">RoboFix <span className="text-blue-700">Systems</span></button>
          <nav className="hidden md:flex gap-7 text-sm text-gray-600">
            <button onClick={() => go("home")} className={page === "home" ? "text-black font-semibold" : "hover:text-black"}>Home</button>
            <button onClick={() => go("services")} className={page === "services" ? "text-black font-semibold" : "hover:text-black"}>Services</button>
            <button onClick={() => go("process")} className={page === "process" ? "text-black font-semibold" : "hover:text-black"}>Process</button>
            <button onClick={() => go("projects")} className={page === "projects" ? "text-black font-semibold" : "hover:text-black"}>Projects</button>
            <button onClick={() => go("plans")} className={page === "plans" ? "text-black font-semibold" : "hover:text-black"}>Plans</button>
            <button onClick={() => go("faq")} className={page === "faq" ? "text-black font-semibold" : "hover:text-black"}>FAQ</button>
          </nav>
          <button onClick={() => go("contact")} className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 rounded-full text-sm font-medium">Request System Audit</button>
        </div>
      </header>

      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-3 flex gap-2 overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => go(t.id)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border ${page === t.id ? "bg-black text-white border-black" : "bg-white border-gray-300 hover:border-gray-500"}`}>{t.label}</button>
          ))}
        </div>
      </div>

      {page === "home" && (
        <section className="max-w-7xl mx-auto px-6 py-14 md:py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-blue-100">WEEK 8 • INTEGRATED ROBOTICS • TROUBLESHOOTING</span>
            <h1 className="text-[42px] leading-[1.05] md:text-[58px] font-bold tracking-tight mt-5">We Build Integrated Robotic Systems That Keep Working.</h1>
            <p className="text-gray-600 text-lg mt-5 leading-relaxed">From sensors and controllers to actuators, AI logic and IoT, we design complete systems, then keep them running with structured diagnostics, debugging and optimization.</p>
            <div className="flex flex-wrap gap-3 mt-7">
              <button onClick={() => go("services")} className="bg-black text-white px-6 py-3.5 rounded-full text-sm font-medium">Explore Services →</button>
              <button onClick={() => go("contact")} className="border border-gray-300 px-6 py-3.5 rounded-full text-sm font-medium">Book Free Audit</button>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-10 border-t border-gray-100 pt-6">
              <div><p className="text-2xl font-bold">120+</p><p className="text-xs text-gray-500 mt-1">Systems Delivered</p></div>
              <div><p className="text-2xl font-bold">98%</p><p className="text-xs text-gray-500 mt-1">Uptime After Fix</p></div>
              <div><p className="text-2xl font-bold">24h</p><p className="text-xs text-gray-500 mt-1">Priority Response</p></div>
            </div>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-[24px] p-6 shadow-sm">
            <div className="flex justify-between items-center"><p className="font-semibold">Integrated System — Live</p><span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full">● All Connected</span></div>
            {[
              { n: "Sensors", d: "Ultrasonic, Line, Camera" },
              { n: "Controller", d: "Arduino / ESP32 / Pi" },
              { n: "Actuators", d: "DC Motors + Servos" },
              { n: "AI Logic", d: "Perception + Decision" },
              { n: "IoT Dashboard", d: "Live telemetry" },
            ].map((s, i) => (
              <div key={s.n} className="flex items-center gap-4 py-3.5 border-b border-gray-100 last:border-0">
                <span className="w-8 h-8 bg-blue-700 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                <div><p className="text-sm font-medium">{s.n}</p><p className="text-xs text-gray-500">{s.d}</p></div>
                <span className="ml-auto w-2.5 h-2.5 bg-green-500 rounded-full"></span>
              </div>
            ))}
            <div className="bg-white border border-gray-200 rounded-xl p-4 mt-4 text-xs text-gray-600">Last diagnostic: <b className="text-black">Passed</b> — Sensors calibrated, motors tested, code verified.</div>
            <button onClick={() => go("health")} className="w-full mt-3 bg-black text-white py-3 rounded-full text-sm font-medium">Run Health Check →</button>
          </div>
        </section>
      )}

      {page === "services" && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <p className="text-blue-700 text-sm font-semibold">SERVICES</p>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">Everything to build it, and keep it working.</h2>
          <p className="text-gray-600 mt-2 text-sm">Click Learn more on any service to see full details.</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {servicesData.map((s, idx) => (
              <div key={s.t} className={`border rounded-2xl p-6 hover:shadow-md transition ${selectedService === idx ? "border-blue-700 shadow-md" : "border-gray-200"}`}>
                <span className="w-10 h-10 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center text-lg">{s.icon}</span>
                <h3 className="font-semibold mt-4 leading-snug">{s.t}</h3>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">{s.d}</p>
                <p className="text-sm font-bold mt-3">{s.price} • {s.time}</p>
                <button onClick={() => setSelectedService(selectedService === idx ? null : idx)} className="text-sm text-blue-700 font-medium mt-4">{selectedService === idx ? "Hide details ↑" : "Learn more →"}</button>
              </div>
            ))}
          </div>
          {selectedService !== null && (
            <div className="border border-blue-200 bg-blue-50/50 rounded-2xl p-6 mt-6">
              <div className="flex justify-between items-start"><h3 className="font-bold text-xl">{servicesData[selectedService].t}</h3><button onClick={() => setSelectedService(null)} className="text-gray-500 text-xl px-2">×</button></div>
              <p className="text-sm text-gray-600 mt-2">Time: {servicesData[selectedService].time} • Price: {servicesData[selectedService].price}</p>
              <div className="grid md:grid-cols-2 gap-6 mt-5">
                <div><p className="font-semibold text-sm">What is included:</p><ul className="text-sm text-gray-600 mt-2 space-y-1">{servicesData[selectedService].includes.map((it) => <li key={it}>✓ {it}</li>)}</ul></div>
                <div><p className="font-semibold text-sm">You will receive:</p><p className="text-sm text-gray-600 mt-2">{servicesData[selectedService].deliverables}</p></div>
              </div>
              <div className="flex flex-wrap gap-3 mt-6">
                <button onClick={() => { setCService(servicesData[selectedService].t); go("contact"); }} className="bg-blue-700 text-white px-5 py-3 rounded-full text-sm font-medium">Book this service →</button>
                <button onClick={() => { setChatOpen(true); setInput(`Tell me about ${servicesData[selectedService].t}`); }} className="border border-gray-300 bg-white px-5 py-3 rounded-full text-sm font-medium">Ask AI about this</button>
              </div>
            </div>
          )}
        </section>
      )}

      {page === "process" && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <p className="text-blue-700 text-sm font-semibold">HOW WE WORK</p>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">A clear process, from idea to maintained system.</h2>
          <p className="text-gray-600 mt-2 text-sm">Click any step to see tasks and output.</p>
          <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4 mt-8">
            {processData.map((s, i) => (
              <button key={s.title} onClick={() => setSelectedStep(i)} className={`text-left rounded-2xl p-5 border ${selectedStep === i ? "border-blue-700 bg-blue-50 shadow-md" : "bg-white border-gray-200"}`}>
                <p className="text-blue-700 font-bold text-sm">0{i + 1}</p>
                <p className="text-sm font-semibold mt-3 leading-snug">{s.title}</p>
                <p className="text-xs text-gray-500 mt-2">{s.desc}</p>
                <p className="text-xs text-blue-700 font-medium mt-3">{selectedStep === i ? "Selected ✓" : "Click to view →"}</p>
              </button>
            ))}
          </div>
          {selectedStep !== null && (
            <div className="border border-gray-200 rounded-2xl p-6 mt-6 bg-gray-50">
              <h3 className="font-bold text-lg">Step {selectedStep + 1}: {processData[selectedStep].title}</h3>
              <p className="text-sm text-gray-600 mt-2">Output: {processData[selectedStep].output}</p>
              <ul className="mt-3 space-y-1">{processData[selectedStep].tasks.map((t) => <li key={t} className="text-sm">✓ {t}</li>)}</ul>
              <button onClick={() => go("contact")} className="bg-black text-white px-5 py-3 rounded-full text-sm font-medium mt-5">Start with this step →</button>
            </div>
          )}
        </section>
      )}

      {page === "health" && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <p className="text-blue-700 text-sm font-semibold">INTERACTIVE DIAGNOSTIC</p>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">System Health Check</h2>
          <p className="text-gray-600 mt-2">Select a symptom to see how we diagnose it. Or ask the AI chatbot.</p>
          <div className="flex flex-wrap gap-2 mt-6">
            {Object.keys(symptoms).map((k) => (
              <button key={k} onClick={() => setSymptom(k)} className={`px-4 py-2.5 rounded-full text-sm border font-medium ${symptom === k ? "bg-black text-white border-black" : "bg-white hover:border-gray-400"}`}>
                {k === "spins" ? "Robot Spins" : k === "zero" ? "Sensor Reads Zero" : k === "jitter" ? "Servo Jitters" : "Robot Stops"}
              </button>
            ))}
          </div>
          <div className="border border-gray-200 rounded-2xl p-6 mt-4 bg-gray-50">
            <p><b>Probable Cause:</b> {symptoms[symptom].cause}</p>
            <p className="mt-2"><b>Test:</b> {symptoms[symptom].test}</p>
            <p className="mt-2"><b>Fix:</b> {symptoms[symptom].fix}</p>
            <div className="flex flex-wrap gap-3 mt-5">
              <button onClick={() => go("contact")} className="bg-blue-700 text-white px-5 py-2.5 rounded-full text-sm font-medium">Book fix for this issue →</button>
              <button onClick={() => { setChatOpen(true); setInput(`My robot ${symptom === "spins" ? "spins" : symptom === "zero" ? "sensor reads zero" : symptom === "jitter" ? "servo jitters" : "stops randomly"}`); }} className="border border-gray-300 bg-white px-5 py-2.5 rounded-full text-sm font-medium">Ask AI about this</button>
            </div>
          </div>
        </section>
      )}

      {page === "projects" && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <p className="text-blue-700 text-sm font-semibold">PROJECTS</p>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">Built, tested, and maintained.</h2>
          <p className="text-gray-600 mt-2 text-sm">Click any project to see the full case study.</p>
          <div className="grid md:grid-cols-3 gap-4 mt-8">
            {projectsData.map((proj, idx) => (
              <button key={proj.t} onClick={() => setSelectedProject(idx)} className="text-left border border-gray-200 rounded-2xl p-6 hover:shadow-md transition bg-white">
                <span className="text-[11px] font-bold tracking-wider bg-gray-100 px-2.5 py-1 rounded-full">{proj.tag}</span>
                <h3 className="font-semibold text-lg mt-4">{proj.t}</h3>
                <p className="text-sm text-gray-600 mt-3"><b className="text-black">Problem:</b> {proj.p}</p>
                <p className="text-sm text-gray-600 mt-2"><b className="text-black">Solution:</b> {proj.s}</p>
                <p className="text-sm text-blue-700 font-semibold mt-4">{proj.o}</p>
                <p className="text-sm text-blue-700 font-medium mt-2">View case study →</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {page === "why" && (
        <section className="mx-6 rounded-[24px] my-6 bg-black text-white">
          <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-2 gap-10">
            <div><p className="text-blue-400 text-sm font-semibold">WHY ROBOFIX</p><h2 className="text-3xl md:text-4xl font-bold mt-2 leading-tight">We do not just build robots. We make sure they keep working.</h2><p className="text-gray-400 mt-4 leading-relaxed">Most projects fail after demo day because of loose wiring, uncalibrated sensors, and untested code. We document every test and fix, so your system is reliable, not just working once.</p><p className="text-sm text-gray-400 mt-4">Click any card to see details.</p></div>
            <div className="grid grid-cols-2 gap-4">
              {whyData.map((w, i) => (
                <button key={w.t} onClick={() => setSelectedWhy(i)} className={`text-left rounded-2xl p-5 border ${selectedWhy === i ? "bg-white text-black border-white" : "bg-white/10 border-white/10"}`}><p className="font-semibold">{w.t}</p><p className={`text-sm mt-2 ${selectedWhy === i ? "text-gray-600" : "text-gray-300"}`}>{w.d}</p><p className="text-xs mt-3 font-medium">{selectedWhy === i ? "Selected ✓" : "Click to view →"}</p></button>
              ))}
            </div>
          </div>
          {selectedWhy !== null && (
            <div className="px-6 pb-8"><div className="bg-white text-black rounded-2xl p-5"><p className="font-bold">{whyData[selectedWhy].t}</p><p className="text-sm text-gray-600 mt-2">{whyData[selectedWhy].detail}</p></div></div>
          )}
        </section>
      )}

      {page === "plans" && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <p className="text-blue-700 text-sm font-semibold">MAINTENANCE PLANS</p>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">Choose your support level.</h2>
          <div className="grid md:grid-cols-3 gap-4 mt-8">
            {[
              { name: "Essential", price: "$199", per: "/month", desc: "Quarterly health check, remote diagnostics, email support, fault log" },
              { name: "Professional", price: "$499", per: "/month", desc: "Monthly health check, priority debugging, on-site visit, performance report" },
              { name: "Enterprise", price: "Custom", per: "", desc: "Dedicated support, 24/7 monitoring, custom SLA, team training" },
            ].map((p) => (
              <div key={p.name} className={`rounded-2xl p-6 border ${plan === p.name ? "border-blue-700 shadow-md" : "border-gray-200"}`}>
                <div className="flex items-center gap-2"><h3 className="font-bold text-lg">{p.name}</h3>{p.name === "Professional" && <span className="text-[11px] bg-blue-700 text-white px-2 py-1 rounded-full">Most Popular</span>}</div>
                <p className="text-3xl font-bold mt-4">{p.price} <span className="text-sm font-normal text-gray-500">{p.per}</span></p>
                <p className="text-sm text-gray-600 mt-3 leading-relaxed">{p.desc}</p>
                <button onClick={() => { setPlan(p.name); setCPlan(p.name); }} className={`mt-6 w-full py-3 rounded-full text-sm font-medium ${plan === p.name ? "bg-blue-700 text-white" : "bg-black text-white"}`}>{plan === p.name ? "Selected ✓" : "Choose Plan"}</button>
                {plan === p.name && <button onClick={() => go("contact")} className="w-full mt-2 border border-gray-300 py-3 rounded-full text-sm font-medium">Continue to Contact with {p.name} →</button>}
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-4 bg-blue-50 border border-blue-100 rounded-xl p-4">Selected plan: <b>{plan}</b> — It will appear automatically in the Contact form.</p>
        </section>
      )}

      {page === "faq" && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <h2 className="text-3xl md:text-4xl font-bold">Frequently Asked Questions</h2>
          <div className="mt-6 space-y-3 max-w-3xl">
            {faqs.map((f, i) => (
              <div key={f.q} className="border border-gray-200 rounded-2xl overflow-hidden">
                <button onClick={() => setFaq(faq === i ? null : i)} className="w-full text-left px-6 py-4 flex justify-between items-center font-medium">{f.q}<span>{faq === i ? "−" : "+"}</span></button>
                {faq === i && <p className="px-6 pb-5 text-sm text-gray-600 leading-relaxed">{f.a}</p>}
              </div>
            ))}
          </div>
          <button onClick={() => go("contact")} className="bg-black text-white px-6 py-3.5 rounded-full text-sm font-medium mt-6">Still have a question? Contact us →</button>
        </section>
      )}

      {page === "contact" && (
        <section className="max-w-7xl mx-auto px-6 py-10">
          <h2 className="text-3xl md:text-4xl font-bold">Request System Audit</h2>
          <p className="text-gray-600 mt-2">Tell us about your robot. We will reply within 24 hours.</p>
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1.5 rounded-full">Selected Service: {cService}</span>
            <span className="text-xs bg-green-50 text-green-700 border border-green-100 px-3 py-1.5 rounded-full">Selected Plan: {cPlan} ({plan})</span>
          </div>
          {sent ? (
            <div className="bg-green-50 border border-green-200 p-6 rounded-xl mt-6 max-w-3xl">
              <p className="font-bold text-lg">Request received ✓</p>
              <p className="text-sm text-gray-700 mt-2">Thank you {cName || "there"}, our team will contact you at {cEmail || "your email"} within 24 hours.</p>
              <div className="text-sm text-gray-700 mt-4 space-y-1 bg-white border border-green-100 rounded-xl p-4">
                <p><b>Name:</b> {cName}</p>
                <p><b>Company:</b> {cCompany}</p>
                <p><b>Robot:</b> {cRobot}</p>
                <p><b>Service:</b> {cService}</p>
                <p><b>Plan:</b> {cPlan}</p>
                <p><b>Message:</b> {cMsg}</p>
              </div>
              <button onClick={() => { setSent(false); setCName(""); setCMsg(""); }} className="bg-black text-white px-5 py-3 rounded-full text-sm font-medium mt-4">Send another request</button>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="grid md:grid-cols-2 gap-3 mt-6 max-w-3xl">
              <input required value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Your Name" className="border border-gray-300 rounded-xl px-4 py-3.5 bg-white" />
              <input required value={cCompany} onChange={(e) => setCCompany(e.target.value)} placeholder="Company" className="border border-gray-300 rounded-xl px-4 py-3.5 bg-white" />
              <input required value={cEmail} onChange={(e) => setCEmail(e.target.value)} type="email" placeholder="Email" className="border border-gray-300 rounded-xl px-4 py-3.5 bg-white" />
              <select value={cRobot} onChange={(e) => setCRobot(e.target.value)} className="border border-gray-300 rounded-xl px-4 py-3.5 bg-white"><option>Obstacle Avoider</option><option>Pick & Place Arm</option><option>Patrol Bot</option><option>Custom System</option></select>
              <select value={cService} onChange={(e) => setCService(e.target.value)} className="border border-gray-300 rounded-xl px-4 py-3.5 bg-white md:col-span-2"><option>Integrated Robotics Development</option><option>Diagnostics & Troubleshooting</option><option>Debugging & Optimization</option><option>Maintenance & Support</option></select>
              <select value={cPlan} onChange={(e) => { setCPlan(e.target.value); setPlan(e.target.value); }} className="border border-gray-300 rounded-xl px-4 py-3.5 bg-white md:col-span-2"><option>Essential</option><option>Professional</option><option>Enterprise</option></select>
              <textarea required value={cMsg} onChange={(e) => setCMsg(e.target.value)} placeholder="Tell us about your robot and issue" className="border border-gray-300 rounded-xl px-4 py-3.5 md:col-span-2 bg-white" rows={4} />
              <button className="bg-blue-700 hover:bg-blue-800 text-white py-3.5 rounded-full md:col-span-2 font-medium">Send Request — {cPlan} Plan</button>
            </form>
          )}
        </section>
      )}

      <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        <div className="flex justify-center gap-5 mb-2">
          <button onClick={() => go("services")} className="hover:text-black">Services</button>
          <button onClick={() => go("projects")} className="hover:text-black">Projects</button>
          <button onClick={() => go("plans")} className="hover:text-black">Plans</button>
          <button onClick={() => go("contact")} className="hover:text-black">Contact</button>
        </div>
        RoboFix Systems • Integrated Robotics • Troubleshooting • Maintenance • ©️ 2026
      </footer>

      {selectedProject !== null && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedProject(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start"><span className="text-[11px] font-bold bg-gray-100 px-2.5 py-1 rounded-full">{projectsData[selectedProject].tag}</span><button onClick={() => setSelectedProject(null)} className="text-xl px-2">×</button></div>
            <h3 className="font-bold text-xl mt-3">{projectsData[selectedProject].t}</h3>
            <p className="text-sm text-gray-600 mt-3">{projectsData[selectedProject].detail}</p>
            <p className="text-sm mt-4"><b>Duration:</b> {projectsData[selectedProject].duration}</p>
            <p className="text-sm mt-1"><b>Tech:</b> {projectsData[selectedProject].tech}</p>
            <p className="font-semibold text-sm mt-4">Results:</p>
            <ul className="mt-2 space-y-1">{projectsData[selectedProject].results.map((r) => <li key={r} className="text-sm">✓ {r}</li>)}</ul>
            <div className="flex gap-3 mt-6">
              <button onClick={() => { setSelectedProject(null); go("contact"); }} className="bg-blue-700 text-white px-5 py-3 rounded-full text-sm font-medium flex-1">Build like this →</button>
              <button onClick={() => setSelectedProject(null)} className="border border-gray-300 px-5 py-3 rounded-full text-sm font-medium">Close</button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
        {chatOpen && (
          <div className="w-[340px] max-w-[90vw] bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden mb-3">
            <div className="bg-black text-white px-4 py-3.5 flex justify-between items-center">
              <div><p className="font-semibold text-sm">RoboFix AI Assistant</p><p className="text-[11px] text-gray-300">Online • Replies instantly</p></div>
              <button onClick={() => setChatOpen(false)} className="text-white/80 text-lg px-2">×</button>
            </div>
            <div ref={chatRef} className="h-[320px] overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.map((m, i) => (
                <div key={i} className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${m.from === "user" ? "bg-blue-700 text-white ml-auto" : "bg-white border border-gray-200"}`}>{m.text}</div>
              ))}
              {typing && <p className="text-xs text-gray-500">RoboFix AI is typing...</p>}
            </div>
            <div className="flex gap-1.5 px-3 pt-2 overflow-x-auto">
              {["My robot spins", "Sensor reads zero", "Pricing", "Book audit"].map((q) => (
                <button key={q} onClick={() => sendChat(q)} className="shrink-0 text-xs border border-gray-300 px-3 py-1.5 rounded-full bg-white">{q}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); sendChat(); }} className="flex gap-2 p-3 border-t border-gray-100 bg-white">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about your robot..." className="flex-1 border border-gray-300 rounded-full px-4 py-2.5 text-sm outline-none" />
              <button className="bg-blue-700 text-white px-4 py-2.5 rounded-full text-sm font-medium">Send</button>
            </form>
          </div>
        )}
        <button onClick={() => setChatOpen(!chatOpen)} className="bg-blue-700 hover:bg-blue-800 text-white pl-4 pr-5 py-3.5 rounded-full shadow-xl flex items-center gap-2 font-medium text-sm">
          <span className="w-7 h-7 bg-white text-blue-700 rounded-full flex items-center justify-center font-bold">AI</span>
          {chatOpen ? "Close Chat" : "Ask RoboFix AI"}
        </button>
      </div>
    </div>
  );
}