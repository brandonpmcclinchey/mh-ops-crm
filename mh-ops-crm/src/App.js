import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabase";

const TODAY = new Date().toISOString().split("T")[0];

const PC = {
  "Mulberry Farms": { color: "#10b981", sub: "Phase 1 · Phase 2", units: 200, occ: 72, budOcc: 81, gpr: 286000, noi: 141000 },
  "Wrightwell":     { color: "#818cf8", sub: "Parkside · Viking Cove · Notch", units: 145, occ: 81, budOcc: 88, gpr: 195000, noi: 89000 },
  "OpenCasa":       { color: "#fb923c", sub: "Disposition Portfolio", units: 234, occ: 79, budOcc: 85, gpr: 310000, noi: 122000 },
  "Ashton Woods":   { color: "#38bdf8", sub: "Starlight Homes", units: 85, occ: 45, budOcc: 60, gpr: 145000, noi: 52000 },
};
const PORT_NAMES = Object.keys(PC);
const PORTFOLIOS  = ["All", ...PORT_NAMES];
const portColor   = (p) => PC[p]?.color ?? "#8b949e";

const MODULES = [
  { id: "dashboard",   label: "Dashboard" },
  { id: "tasks",       label: "Tasks" },
  { id: "meetings",    label: "Meeting Notes" },
  { id: "tenants",     label: "Tenants & Leases" },
  { id: "maintenance", label: "Maintenance" },
  { id: "guide",       label: "Portfolio Guide" },
];

const TASK_CATS  = ["Leasing","Accounting","Maintenance","Marketing","Reporting","Vendor/Contractor"];
const TASK_STATS = ["Not Started","In Progress","Done"];
const PRIORITIES = ["High","Med","Low"];
const ASSIGNEES  = ["Michael","Brandon","Ally","Karlie","Leasing Team","Maintenance Team","Unassigned"];
const T_STATUSES = ["Current","NTV","Notice","Eviction","Vacant"];
const M_PRIS     = ["Urgent","High","Med","Low"];
const M_STATS    = ["Open","In Progress","On Hold","Closed"];

const CAT_CLR = { Leasing:"#34d399",Accounting:"#60a5fa",Maintenance:"#f97316",Marketing:"#e879f9",Reporting:"#facc15","Vendor/Contractor":"#94a3b8" };
const PRI_CLR = { High:"#f87171",Med:"#fbbf24",Low:"#64748b",Urgent:"#f87171" };
const STS_CLR = { "Not Started":"#4b5563","In Progress":"#fbbf24",Done:"#10b981" };
const STS_ICN = { "Not Started":"○","In Progress":"◑",Done:"●" };
const STS_NXT = { "Not Started":"In Progress","In Progress":"Done",Done:"Not Started" };
const T_CLR   = { Current:"#10b981",NTV:"#fbbf24",Notice:"#fb923c",Eviction:"#f87171",Vacant:"#64748b" };
const M_CLR   = { Open:"#f87171","In Progress":"#fbbf24","On Hold":"#64748b",Closed:"#10b981" };
const M_NXT   = { Open:"In Progress","In Progress":"On Hold","On Hold":"Closed",Closed:"Open" };

const GUIDE = {
  "Mulberry Farms": {
    overview: "200-unit two-phase multifamily. Phase 1: 107 units, Phase 2: 93 units. Stabilization target 95%+. Budget occ 81%, currently tracking to 95% by July.",
    team: [
      {role:"On-Site PM",name:"Jack"},{role:"On-Site Leasing",name:"Mary"},{role:"Leasing",name:"Hannah"},
      {role:"Accounting",name:"Karlie"},{role:"Marketing",name:"Brandon / Deborah"},{role:"Maintenance",name:"Krista / Scott / Matt"},
    ],
    sections: [
      {title:"Leasing",items:["Occupancy vs budget — Phase 1 & 2","Weekly traffic and conversion rate","New leases / renewals / NTV count","Summer renewals — who's staying, leaving, and why","Applications pending or approved","Renewal pipeline: Barbara Kaye (103), Dunbar (181/6-10), Newtons (197)"]},
      {title:"Accounting",items:["Rent roll — pull every Tuesday","Delinquency report — flag 30+ day balances","Collections rate vs budget","NSF charges and payment reversals","Invoice approval queue"]},
      {title:"Marketing",items:["ILS audit — Apartments.com, Zillow, Realtor.com","Campaign performance — leads and cost per lead","SunHealth partnership — materials and outreach status","Phone call tracking — Brandon","Occupancy dashboard updates — Brandon"]},
      {title:"Maintenance",items:["Open work orders — count and priority breakdown","Preventive maintenance schedule","Sliding glass door inspection (all occupied units)","Unit 168 — safety letter / hoarding situation","AT&T setup status"]},
      {title:"Reporting",items:["Occupancy report every Tuesday","Monthly owner performance report (occ, collections, NOI)","Budget vs actuals — flag anything 5%+ or $5K+"]},
    ]
  },
  "Wrightwell": {
    overview: "Three SFR subdivisions: Parkside, Viking Cove, Notch. Multi-state (GA, TN, IN). Active HOA coordination. Data infrastructure gap in Zoho/Revela.",
    team: [
      {role:"Leasing",name:"Marlena"},{role:"Accounting",name:"Ally"},{role:"Marketing",name:"Brandon"},
      {role:"Maintenance (Occ)",name:"Jerry Kurinsky"},{role:"Maintenance (Vac)",name:"Lisa / Kayla Rodriguez"},
    ],
    sections: [
      {title:"Leasing",items:["Per-subdivision traffic and velocity","Remaining Notch inventory — status of each property","159 Kings Way — coming available, prep for leasing","Units for sale: 1132, 1137, 1205 | For rent: 1209","Viking Cove NTV and renewal decisions","3011 Sarah Ln (Notch) — at risk, likelihood of leaving"]},
      {title:"Accounting",items:["Rent roll — all three subdivisions","Sylvester commission resolution","Invoice reissuance: Wrightwell → Marketplace Homes","Delinquency review"]},
      {title:"Reporting",items:["2026 budget review","Reporting standards documentation","Subdivision-level reporting — Zoho CRM (flag blockers)","Monthly performance report"]},
      {title:"Maintenance & HOA",items:["Open work orders by subdivision","6326 Steepleridge (Notch) — eviction-related maintenance","HOA conversation status and next steps","Outstanding vendor invoice approvals"]},
    ]
  },
  "OpenCasa": {
    overview: "SFR disposition portfolio. Active wind-down with resident homeownership outreach. Troy leads dispositions. Karla manages resident outreach calls.",
    team: [
      {role:"Leasing/Sales",name:"Karla"},{role:"Accounting",name:"Ally"},{role:"Marketing",name:"Brandon"},
      {role:"Dispositions",name:"Troy"},{role:"Sales Strategy",name:"Elliott"},
      {role:"Maintenance (Occ)",name:"Jerry Kurinsky"},{role:"Maintenance (Vac)",name:"Lisa"},
    ],
    sections: [
      {title:"Leasing & Unit Status",items:["Unit status — occupied, vacant, notice, pending","Occupancy report and rent roll","Application pipeline review","On-notice and move-in/move-out docs — send to Matt","427 Whispering Pines — hold on list (extra lot situation)"]},
      {title:"Disposition Strategy",items:["Disposition metrics — current pace vs plan","Elliott — sales strategy, BPO, package vs solo, call list","Troy — mortgage providers, credit building, slow-interest leads","Homeownership outreach: Karla calling residents in batches","Price discussion — current rents vs market"]},
      {title:"Accounting & Reporting",items:["Monthly rent roll reconciliation","Letters for reversed payments","Invoice approval queue","Monthly owner report","Delinquency and collections review"]},
      {title:"Marketing",items:["For-sale homes marketing plan (Brandon)","ILS and digital marketing audit","LinkedIn post — draft and publish"]},
    ]
  },
  "Ashton Woods": {
    overview: "Clinton Townhomes — 93 SFR townhome lots, 3BR/1,386 sq ft 'Pulsar' plan. Sylvia Street, Dade City FL 33525. Delivered in 11 tranches: Jul 2025 – Nov 2027.",
    team: [
      {role:"Leasing",name:"Karla"},{role:"Accounting",name:"Karlie / Ally / Sadie"},
      {role:"Marketing",name:"Brandon / Nicole (Concierge)"},{role:"Community Mgr",name:"Mark"},
      {role:"Contracts/Closings",name:"Shelly"},{role:"Construction",name:"Brett (Area CM) / Mike Lewis"},
    ],
    sections: [
      {title:"⚙️ Setup & Infrastructure",items:["Bank accounts confirmed? ← PENDING owner response","Chart of accounts correct? ← PENDING owner response","Revela configured correctly? ← VERIFY","Communicate findings to team leads after above 3 are resolved","Team meeting notes — email out (get Brandon's notes, discuss with Troy, message Thad)"]},
      {title:"📋 Leasing & Resident Policy",items:["Lease terms: Minimum 7 consecutive months — SHORT-TERM RENTALS PROHIBITED","Whole unit only — no room-by-room leasing, no timesharing","One lease per calendar year","Pet policy: Household pets in reasonable numbers, must be leashed or in fenced area outside","Mailbox assignment: confirm with Starlight/Brett ← STILL PENDING","Trash: Municipality-approved containers only. Curbside no earlier than 6pm evening before pickup.","Parking: Designated surfaces only. No parking on lawns or Common Areas."]},
      {title:"🔧 Maintenance & Warranty",items:["ASSOCIATION maintains: Roof shingle replacement, exterior paint, lawn/landscaping, irrigation","OWNER/PM maintains: All interior (HVAC, plumbing, electrical, drywall, floors, fixtures)","Unit turns — confirm responsibility split with Starlight ← STILL PENDING","— KNOWN: Painting → Advantage Painting (Janet Juez, 813-618-2911)","— KNOWN: HVAC → Progressive Air Systems (Caroline Depaz, 727-847-3898)","— KNOWN: Plumbing → JM Gibson Mechanical (Scott Williams, 352-341-4243)","— KNOWN: Electric → Edmonson Electric (813-910-3403 x301)","— KNOWN: Roofing → Proformance Roofing (Lydia Underwood, 407-702-0206)"]},
      {title:"💰 Accounting & HOA",items:["HOA assessments: Annual — due January 1. Delinquent after January 15.","Start-Up Assessment: $300 one-time fee at first sale","Utility providers: STILL PENDING owner response","Rent roll and collections reconciliation — weekly","Monthly investor reporting — automate delivery on the 5th"]},
      {title:"📦 Delivery Schedule",items:["Batch 1: 5 homes — Complete Nov 2025 ✓","Batch 2: 9 homes — Complete Mar 2026 ✓","Batch 3: 8 homes — Complete Jun 2026 (in progress)","Batch 4: 8 homes — Complete Sep 2026","Batch 5-11: Remaining 63 homes through Nov 2027"]},
      {title:"📣 Marketing",items:["Gatehouse website, brochure, flyer — Brandon","Tampa transplants targeting campaign","Advent Healthcare workers / Pasco County teachers outreach","Starlight Homes brand alignment — coordinate with builder","Codebox installation — Jon (vendor), coordinate access with Brett"]},
    ]
  }
};

const fmt$ = (n) => `$${Number(n||0).toLocaleString()}`;

const SEED_TASKS = [
  {title:"Review weekly leasing activity report",portfolio:"Mulberry Farms",category:"Leasing",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Check velocity, traffic sources, and conversion rate"},
  {title:"Follow up on pending applications",portfolio:"Mulberry Farms",category:"Leasing",priority:"High",assignee:"Leasing Team",status:"Not Started",due_date:"",notes:""},
  {title:"Monthly rent roll reconciliation",portfolio:"Mulberry Farms",category:"Accounting",priority:"High",assignee:"Karlie",status:"Not Started",due_date:"",notes:""},
  {title:"Delinquency report review",portfolio:"Mulberry Farms",category:"Accounting",priority:"High",assignee:"Karlie",status:"Not Started",due_date:"",notes:"Flag any 30+ day balances"},
  {title:"ILS listing accuracy audit",portfolio:"Mulberry Farms",category:"Marketing",priority:"Med",assignee:"Brandon",status:"Not Started",due_date:"",notes:"Apartments.com, Zillow, Realtor.com"},
  {title:"Occupancy report and rent roll — weekly Tuesdays",portfolio:"Mulberry Farms",category:"Reporting",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Recurring weekly. Pull every Tuesday."},
  {title:"Summer renewals — who's staying, leaving, and why",portfolio:"Mulberry Farms",category:"Leasing",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Track renewal decisions through summer."},
  {title:"Monthly owner performance report",portfolio:"Mulberry Farms",category:"Reporting",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Include occupancy, collections, and NOI summary."},
  {title:"Weekly leasing report — Parkside, Viking Cove, Notch",portfolio:"Wrightwell",category:"Leasing",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Review per-subdivision traffic and velocity."},
  {title:"Rent roll reconciliation — all subdivisions",portfolio:"Wrightwell",category:"Accounting",priority:"High",assignee:"Karlie",status:"Not Started",due_date:"",notes:""},
  {title:"Subdivision-level reporting — Zoho CRM",portfolio:"Wrightwell",category:"Reporting",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Ongoing data infrastructure issue — flag blockers."},
  {title:"2026 budget review",portfolio:"Wrightwell",category:"Reporting",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:""},
  {title:"HOA conversation",portfolio:"Wrightwell",category:"Vendor/Contractor",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Initiate or follow up on HOA discussion."},
  {title:"Remaining Notch properties",portfolio:"Wrightwell",category:"Leasing",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Review and action plan for remaining Notch inventory."},
  {title:"Unit status review",portfolio:"OpenCasa",category:"Leasing",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Current status of all units — occupied, vacant, notice, pending."},
  {title:"Disposition metrics",portfolio:"OpenCasa",category:"Reporting",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Pull and review disposition performance metrics."},
  {title:"Monthly rent roll reconciliation",portfolio:"OpenCasa",category:"Accounting",priority:"High",assignee:"Ally",status:"Not Started",due_date:"",notes:""},
  {title:"Send team meeting notes email",portfolio:"Ashton Woods",category:"Reporting",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Get Brandon's notes first. Discuss with Troy, then message Thad."},
  {title:"Bank accounts set up? Chart of accounts good?",portfolio:"Ashton Woods",category:"Accounting",priority:"High",assignee:"Ally",status:"Not Started",due_date:"",notes:"Confirm bank account setup and chart of accounts accuracy."},
  {title:"Revela set up correctly?",portfolio:"Ashton Woods",category:"Reporting",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Verify Revela configuration."},
  {title:"New community leasing pipeline review",portfolio:"Ashton Woods",category:"Leasing",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Track by community and builder phase."},
  {title:"Punch list and warranty work tracking",portfolio:"Ashton Woods",category:"Maintenance",priority:"High",assignee:"Maintenance Team",status:"Not Started",due_date:"",notes:"New construction — coordinate with builder warranty team."},
  {title:"Confirm all utility providers",portfolio:"Ashton Woods",category:"Accounting",priority:"High",assignee:"Ally",status:"Not Started",due_date:"",notes:"Need full provider list per unit/community for onboarding."},
  {title:"Confirm HOA dues and what's included",portfolio:"Ashton Woods",category:"Accounting",priority:"High",assignee:"Ally",status:"Not Started",due_date:"",notes:"Required for accurate rent pricing and resident communication."},
  {title:"Warranty maintenance — get vendor list from Starlight",portfolio:"Ashton Woods",category:"Vendor/Contractor",priority:"High",assignee:"Michael",status:"Not Started",due_date:"",notes:"Need preferred vendor sheet for PM team."},
];

const SEED_TENANTS = [
  {unit:"103",name:"Barbara Kaye",portfolio:"Mulberry Farms",rent:1420,lease_end:"2026-04-30",status:"NTV",renewal_status:"Renewing 4/30 — confirm",notes:"Follow up on renewal confirmation"},
  {unit:"116",name:"Linda Anderson",portfolio:"Mulberry Farms",rent:1380,lease_end:"2026-06-30",status:"Current",renewal_status:"Renewing ✓",notes:""},
  {unit:"181",name:"Dunbar",portfolio:"Mulberry Farms",rent:1450,lease_end:"2026-06-10",status:"Current",renewal_status:"Moving out",notes:"MI 6/10 — confirm date"},
  {unit:"197",name:"Newtons",portfolio:"Mulberry Farms",rent:1450,lease_end:"2026-07-31",status:"Current",renewal_status:"TBD",notes:""},
  {unit:"42",name:"Vacant — NTV",portfolio:"Mulberry Farms",rent:1390,lease_end:"2026-04-30",status:"NTV",renewal_status:"",notes:"Going vacant"},
  {unit:"168",name:"Flagged Resident",portfolio:"Mulberry Farms",rent:1390,lease_end:"2026-08-31",status:"Current",renewal_status:"TBD",notes:"Safety letter / hoarding situation"},
  {unit:"Parkside-TBD",name:"Shanna",portfolio:"Wrightwell",rent:1650,lease_end:"2026-03-31",status:"Eviction",renewal_status:"",notes:"Eviction in progress"},
  {unit:"1209",name:"For Rent",portfolio:"Wrightwell",rent:1785,lease_end:"",status:"Vacant",renewal_status:"",notes:"Available for rent — $1,785"},
  {unit:"3011 Sarah Ln",name:"At-Risk Tenant",portfolio:"Wrightwell",rent:1580,lease_end:"2026-06-30",status:"Current",renewal_status:"At Risk",notes:"Notch — likelihood of leaving unclear"},
  {unit:"6326 Steepleridge",name:"Eviction",portfolio:"Wrightwell",rent:1540,lease_end:"2026-01-31",status:"Eviction",renewal_status:"",notes:"Notch — eviction in process"},
  {unit:"427 Whispering Pines",name:"TBD",portfolio:"OpenCasa",rent:1320,lease_end:"2026-09-30",status:"Current",renewal_status:"Hold",notes:"Extra lot situation — hold on list"},
  {unit:"Bldg 10-A",name:"New Resident",portfolio:"Ashton Woods",rent:1850,lease_end:"2027-03-31",status:"Current",renewal_status:"New Lease",notes:""},
];

const SEED_WORK = [
  {title:"Unit 25 — power/utilities issue",portfolio:"Mulberry Farms",unit:"25",priority:"Urgent",assignee:"Karlie",status:"Open",opened:TODAY,notes:"Follow up with Kathy on utility setup."},
  {title:"Unit 168 — hoarding/safety inspection",portfolio:"Mulberry Farms",unit:"168",priority:"High",assignee:"Michael",status:"Open",opened:TODAY,notes:"Safety letter needed. Coordinate with Jack."},
  {title:"AT&T setup",portfolio:"Mulberry Farms",unit:"Community",priority:"High",assignee:"Michael",status:"Open",opened:TODAY,notes:"AT&T installation flagged as urgent."},
  {title:"Sliding glass door inspection — all occupied units",portfolio:"Mulberry Farms",unit:"Multiple",priority:"Med",assignee:"Maintenance Team",status:"Open",opened:TODAY,notes:""},
  {title:"6326 Steepleridge — eviction-related maintenance",portfolio:"Wrightwell",unit:"6326 Steepleridge",priority:"High",assignee:"Maintenance Team",status:"Open",opened:TODAY,notes:"Coordinate with eviction timeline."},
  {title:"Punch list review — Bldg 10",portfolio:"Ashton Woods",unit:"Bldg 10",priority:"High",assignee:"Brett",status:"Open",opened:TODAY,notes:"13 units end of month. Punch list must be complete."},
  {title:"Codebox installation",portfolio:"Ashton Woods",unit:"Multiple",priority:"High",assignee:"Jon (Vendor)",status:"Open",opened:TODAY,notes:"Boxes shipped. Coordinate access with Brett."},
];

const SEED_MEETINGS = [
  {title:"Team Meeting — Ashton Woods Onboarding",portfolio:"Ashton Woods",date:"2026-04-13",content:"Attendees: Michael, Brandon, Troy\n\n• Bank accounts — confirm setup with Ally\n• Chart of accounts — verify before reporting goes out\n• Revela — confirm configuration is correct\n• Action: email full notes to team. Get Brandon's notes. Discuss with Troy. Message Thad.\n• Bldg 10 — 13 units coming end of month\n• Brett onsite M–F, coordinate installer and photographer access"},
  {title:"Weekly Leasing Meeting — Mulberry Farms",portfolio:"Mulberry Farms",date:"2026-04-08",content:"Occupancy: 72% vs 81% budget. Trending toward 95% by July.\n\n• Units 42 & 156 going NTV\n• Barbara Kaye (103) — renewal 4/30, confirm\n• Linda Anderson (116/47/55) — all renewing\n• Dunbar (181) MI 6/10, Newtons (197) confirm\n• SunHealth materials — strong marketing opportunity\n• Brandon: campaigns, phone tracking, historic data collection"},
  {title:"Wrightwell Operations Review",portfolio:"Wrightwell",date:"2026-03-27",content:"Parkside: Shanna — eviction update. Units 1132/1137/1205 for sale, 1209 for rent.\n\nViking Cove: NTV — monitor. Lease renewal at $1,785 — decision pending.\n\nNotch: 3011 Sarah Ln — at risk. 6326 Steepleridge — eviction in process."},
  {title:"OpenCasa Disposition Strategy Session",portfolio:"OpenCasa",date:"2026-03-27",content:"Attendees: Michael, Troy, Elliott, Will\n\n• Troy — mortgage providers, credit building, slow-interest leads\n• Elliott — sales strategy, BPO, package vs solo, call list\n• Karla — resident calls in batches with finalized script\n• 427 Whispering Pines — hold (extra lot)"},
];

const BT  = {title:"",portfolio:"Mulberry Farms",category:"Leasing",priority:"Med",assignee:"Michael",status:"Not Started",due_date:"",notes:""};
const BTn = {unit:"",name:"",portfolio:"Mulberry Farms",rent:"",lease_end:"",status:"Current",renewal_status:"",notes:""};
const BW  = {title:"",portfolio:"Mulberry Farms",unit:"",priority:"Med",assignee:"Michael",status:"Open",opened:TODAY,notes:""};
const BM  = {title:"",portfolio:"Mulberry Farms",date:TODAY,content:""};

export default function App() {
  const [activePort, setActivePort] = useState("All");
  const [activeMod,  setActiveMod]  = useState("dashboard");
  const [tasks,      setTasks]      = useState([]);
  const [tenants,    setTenants]    = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [meetings,   setMeetings]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [seeded,     setSeeded]     = useState(false);

  const [tCat,    setTCat]    = useState("All");
  const [tStat,   setTStat]   = useState("All");
  const [tSort,   setTSort]   = useState("priority");
  const [tenStat, setTenStat] = useState("All");
  const [wkStat,  setWkStat]  = useState("All");
  const [wkPri,   setWkPri]   = useState("All");

  const [modal,      setModal]      = useState(null);
  const [form,       setForm]       = useState({});
  const [expanded,   setExpanded]   = useState({});
  const [guideSec,   setGuideSec]   = useState({});
  const [delConfirm, setDelConfirm] = useState(null);
  const [saving,     setSaving]     = useState(false);

  useEffect(() => {
    const l = document.createElement("link");
    l.href = "https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap";
    l.rel = "stylesheet";
    document.head.appendChild(l);
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [t, tn, w, m] = await Promise.all([
      supabase.from("tasks").select("*").order("created_at"),
      supabase.from("tenants").select("*").order("created_at"),
      supabase.from("work_orders").select("*").order("created_at"),
      supabase.from("meetings").select("*").order("date", { ascending: false }),
    ]);
    setTasks(t.data || []);
    setTenants(tn.data || []);
    setWorkOrders(w.data || []);
    setMeetings(m.data || []);
    setLoading(false);
    return (t.data || []).length;
  }, []);

  useEffect(() => {
    fetchAll().then(async (count) => {
      if (count === 0 && !seeded) {
        setSeeded(true);
        await Promise.all([
          supabase.from("tasks").insert(SEED_TASKS),
          supabase.from("tenants").insert(SEED_TENANTS),
          supabase.from("work_orders").insert(SEED_WORK),
          supabase.from("meetings").insert(SEED_MEETINGS),
        ]);
        fetchAll();
      }
    });
  }, [fetchAll, seeded]);

  const pf = (arr) => activePort === "All" ? arr : arr.filter(x => x.portfolio === activePort);

  async function cycleTask(id, currentStatus) {
    const next = STS_NXT[currentStatus];
    setTasks(ts => ts.map(t => t.id === id ? {...t, status: next} : t));
    await supabase.from("tasks").update({ status: next }).eq("id", id);
  }

  async function cycleWO(id, currentStatus) {
    const next = M_NXT[currentStatus];
    setWorkOrders(ws => ws.map(w => w.id === id ? {...w, status: next} : w));
    await supabase.from("work_orders").update({ status: next }).eq("id", id);
  }

  const toggleExp = (id) => setExpanded(p => ({...p, [id]: !p[id]}));
  const toggleSec = (k)  => setGuideSec(p => ({...p, [k]: p[k] === false ? true : false}));

  function openModal(type, item = null) {
    const blanks = {task:BT, tenant:BTn, work:BW, meeting:BM};
    setModal({ type, id: item?.id ?? null });
    setForm(item ? {...item} : {...blanks[type], portfolio: activePort !== "All" ? activePort : "Mulberry Farms"});
  }

  async function submitModal() {
    setSaving(true);
    const tableMap = {task:"tasks", tenant:"tenants", work:"work_orders", meeting:"meetings"};
    const table = tableMap[modal.type];
    const payload = {...form};

    if (modal.id) {
      await supabase.from(table).update(payload).eq("id", modal.id);
    } else {
      delete payload.id;
      await supabase.from(table).insert(payload);
    }
    await fetchAll();
    setSaving(false);
    setModal(null);
  }

  async function delItem(table, id) {
    const tableMap = {tasks:"tasks", tenants:"tenants", workOrders:"work_orders", meetings:"meetings"};
    await supabase.from(tableMap[table]).delete().eq("id", id);
    await fetchAll();
    setDelConfirm(null);
  }

  const FF  = "'Syne', system-ui, sans-serif";
  const FFM = "'IBM Plex Mono', monospace";

  const css = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::-webkit-scrollbar { width: 5px; height: 5px; }
    ::-webkit-scrollbar-track { background: #0d1117; }
    ::-webkit-scrollbar-thumb { background: #2a2f3a; border-radius: 3px; }
    input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.4); }
    button:hover { opacity: 0.85; }
  `;

  const S = {
    root:      {fontFamily:FF, background:"#080c14", color:"#c9d1d9", minHeight:"100vh", display:"flex", flexDirection:"column"},
    hdr:       {background:"#0d1117", borderBottom:"1px solid #1e2330", padding:"10px 20px", display:"flex", alignItems:"center", justifyContent:"space-between"},
    logo:      {fontSize:"15px", fontWeight:800, color:"#f0f6fc", letterSpacing:"-0.5px"},
    logoSub:   {fontSize:"9px", color:"#4b5563", fontFamily:FFM, letterSpacing:"1.5px", textTransform:"uppercase", marginTop:"2px"},
    portTabs:  {display:"flex", background:"#0d1117", borderBottom:"1px solid #1e2330", padding:"0 20px", overflowX:"auto"},
    pTab:      (active,p) => ({padding:"7px 12px 5px", fontSize:"11px", fontWeight:active?700:400, color:active?(p==="All"?"#f0f6fc":portColor(p)):"#4b5563", background:"none", border:"none", borderBottom:active?`2px solid ${p==="All"?"#f0f6fc":portColor(p)}`:"2px solid transparent", cursor:"pointer", whiteSpace:"nowrap", fontFamily:FF}),
    modTabs:   {display:"flex", background:"#161b22", borderBottom:"1px solid #1e2330", padding:"0 20px", overflowX:"auto"},
    mTab:      (active) => ({padding:"7px 12px 5px", fontSize:"10px", fontWeight:active?700:400, color:active?"#f0f6fc":"#4b5563", background:"none", border:"none", borderBottom:active?"2px solid #f0f6fc":"2px solid transparent", cursor:"pointer", whiteSpace:"nowrap", fontFamily:FF}),
    content:   {flex:1, padding:"18px 20px 48px", overflow:"auto"},
    grid2:     {display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px"},
    grid4:     {display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:"8px"},
    card:      (bc) => ({background:"#0d1117", border:"1px solid #1e2330", borderLeft:bc?`3px solid ${bc}`:"1px solid #1e2330", borderRadius:"6px", padding:"12px 14px"}),
    kpiN:      {fontSize:"20px", fontWeight:700, color:"#f0f6fc", lineHeight:1.2},
    kpiL:      {fontSize:"9px", color:"#4b5563", fontFamily:FFM, letterSpacing:"0.8px", textTransform:"uppercase", marginTop:"3px"},
    kpiS:      (c="#4b5563") => ({fontSize:"10px", color:c, fontFamily:FFM, marginTop:"2px"}),
    bar:       {background:"#1e2330", borderRadius:"3px", height:"4px", overflow:"hidden", marginTop:"6px"},
    barFill:   (w,c) => ({width:`${Math.min(w,100)}%`, height:"100%", background:c, borderRadius:"3px"}),
    secTitle:  {fontSize:"9px", color:"#4b5563", fontFamily:FFM, letterSpacing:"1px", textTransform:"uppercase", marginBottom:"8px", marginTop:"18px"},
    row:       {display:"flex", alignItems:"center", justifyContent:"space-between"},
    badge:     (bg,c) => ({fontSize:"9px", background:bg, color:c, borderRadius:"3px", padding:"2px 5px", fontWeight:600, fontFamily:FFM}),
    meta:      (c="#4b5563") => ({fontSize:"9px", color:c, fontFamily:FFM}),
    metaRow:   {display:"flex", gap:"5px", marginTop:"4px", flexWrap:"wrap", alignItems:"center"},
    iCard:     (dim) => ({background:"#0d1117", border:"1px solid #1e2330", borderRadius:"6px", padding:"9px 11px", opacity:dim?0.5:1, marginBottom:"4px"}),
    iTitle:    (dim) => ({fontSize:"12px", fontWeight:600, color:dim?"#4b5563":"#e6edf3", textDecoration:dim?"line-through":"none", fontFamily:FF}),
    aRow:      {display:"flex", gap:"4px", justifyContent:"flex-end", marginTop:"5px"},
    aBtn:      (c) => ({background:"none", border:"none", cursor:"pointer", color:c, fontSize:"10px", padding:"2px 5px", fontFamily:FF}),
    fRow:      {display:"flex", gap:"8px", alignItems:"center", marginBottom:"10px", flexWrap:"wrap"},
    sel:       {background:"#0d1117", border:"1px solid #1e2330", borderRadius:"5px", color:"#8b949e", padding:"4px 7px", fontSize:"10px", cursor:"pointer", fontFamily:FF, outline:"none"},
    addBtn:    {background:"#238636", color:"#fff", border:"none", borderRadius:"5px", padding:"5px 10px", fontSize:"10px", fontWeight:700, cursor:"pointer", fontFamily:FF, marginLeft:"auto"},
    stsBtn:    (c) => ({background:"none", border:"none", cursor:"pointer", color:c, fontSize:"13px", padding:0, flexShrink:0, lineHeight:1}),
    guideCard: {background:"#0d1117", border:"1px solid #1e2330", borderRadius:"5px", marginBottom:"4px", overflow:"hidden"},
    guideHdr:  {fontSize:"11px", fontWeight:700, color:"#c9d1d9", padding:"8px 12px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center", fontFamily:FF},
    guideItem: {fontSize:"11px", color:"#6e7681", padding:"3px 12px 3px 22px", fontFamily:FFM, lineHeight:1.6, borderTop:"1px solid #1e233022"},
    noteBox:   {fontSize:"11px", color:"#6e7681", background:"#161b22", borderRadius:"4px", padding:"7px 9px", marginTop:"5px", fontFamily:FFM, lineHeight:1.65, whiteSpace:"pre-wrap"},
    pill:      (c) => ({fontSize:"9px", background:"#1e2330", color:c, borderRadius:"10px", padding:"1px 5px", fontFamily:FFM, marginLeft:"4px"}),
    ov:        {position:"fixed", inset:0, background:"rgba(0,0,0,0.8)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:300, padding:"16px"},
    mod:       {background:"#161b22", border:"1px solid #2a2f3a", borderRadius:"10px", padding:"20px", width:"100%", maxWidth:"460px", maxHeight:"92vh", overflowY:"auto"},
    mT:        {fontSize:"14px", fontWeight:700, color:"#f0f6fc", marginBottom:"14px", fontFamily:FF},
    fG:        {marginBottom:"10px"},
    fL:        {display:"block", fontSize:"9px", color:"#4b5563", marginBottom:"4px", fontFamily:FFM, letterSpacing:"0.8px", textTransform:"uppercase"},
    fI:        {width:"100%", background:"#0d1117", border:"1px solid #2a2f3a", borderRadius:"5px", color:"#c9d1d9", padding:"6px 8px", fontSize:"12px", outline:"none", fontFamily:FF},
    fTA:       {width:"100%", background:"#0d1117", border:"1px solid #2a2f3a", borderRadius:"5px", color:"#c9d1d9", padding:"6px 8px", fontSize:"11px", outline:"none", fontFamily:FFM, resize:"vertical", minHeight:"72px"},
    fR2:       {display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px"},
    mBts:      {display:"flex", gap:"6px", justifyContent:"flex-end", marginTop:"14px"},
    bCan:      {background:"none", border:"1px solid #2a2f3a", color:"#8b949e", borderRadius:"5px", padding:"6px 12px", cursor:"pointer", fontFamily:FF, fontSize:"11px"},
    bSub:      {background:"#238636", color:"#fff", border:"none", borderRadius:"5px", padding:"6px 12px", cursor:"pointer", fontFamily:FF, fontSize:"11px", fontWeight:700},
    bDel:      {background:"#da3633", color:"#fff", border:"none", borderRadius:"5px", padding:"6px 12px", cursor:"pointer", fontFamily:FF, fontSize:"11px", fontWeight:700},
  };

  const F = (k, label, el="input", opts=null, type2="text") => (
    <div style={S.fG}>
      <label style={S.fL}>{label}</label>
      {el==="input"    && <input type={type2} style={{...S.fI, colorScheme:"dark"}} value={form[k]||""} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} />}
      {el==="select"   && <select style={{...S.fI, cursor:"pointer"}} value={form[k]||""} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))}>{(opts||[]).map(o=><option key={o}>{o}</option>)}</select>}
      {el==="textarea" && <textarea style={S.fTA} value={form[k]||""} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} />}
    </div>
  );

  function renderDashboard() {
    const ports  = activePort==="All" ? PORT_NAMES : [activePort];
    const totU   = ports.reduce((s,p)=>s+PC[p].units,0);
    const totOcc = ports.reduce((s,p)=>s+Math.round(PC[p].units*PC[p].occ/100),0);
    const totGPR = ports.reduce((s,p)=>s+PC[p].gpr,0);
    const totNOI = ports.reduce((s,p)=>s+PC[p].noi,0);
    const openWO = pf(workOrders).filter(w=>w.status==="Open"||w.status==="In Progress").length;
    const openTk = pf(tasks).filter(t=>t.status!=="Done").length;
    const occPct = Math.round(totOcc/totU*100);

    return (
      <div>
        <div style={{...S.row, marginBottom:"14px"}}>
          <div>
            <span style={{fontSize:"13px", fontWeight:700, color:"#f0f6fc"}}>{activePort==="All"?"All Portfolios":activePort}</span>
            {activePort!=="All" && <span style={{...S.meta(), marginLeft:"8px"}}>{PC[activePort].sub}</span>}
          </div>
          <span style={S.meta()}>{TODAY}</span>
        </div>
        <div style={S.grid4}>
          {[
            {label:"Total Units",  val:totU,         sub:`${totOcc} occupied`},
            {label:"Occupancy",    val:`${occPct}%`, sub:`Budget: avg ${Math.round(ports.reduce((s,p)=>s+PC[p].budOcc,0)/ports.length)}%`, bar:true, barVal:occPct, barColor:"#10b981"},
            {label:"Monthly GPR",  val:fmt$(totGPR), sub:`NOI: ${fmt$(totNOI)}`},
            {label:"Open Tasks",   val:openTk,       sub:`${openWO} open work orders`, subColor:openWO>5?"#f87171":"#4b5563"},
          ].map(k=>(
            <div key={k.label} style={S.card(null)}>
              <div style={S.kpiN}>{k.val}</div>
              <div style={S.kpiL}>{k.label}</div>
              {k.bar && <div style={S.bar}><div style={S.barFill(k.barVal,k.barColor)}/></div>}
              <div style={S.kpiS(k.subColor||"#4b5563")}>{k.sub}</div>
            </div>
          ))}
        </div>
        {activePort==="All" && (
          <>
            <div style={S.secTitle}>Portfolio Breakdown</div>
            <div style={S.grid2}>
              {PORT_NAMES.map(p=>{
                const meta=PC[p], delta=meta.occ-meta.budOcc;
                const ptTk=tasks.filter(t=>t.portfolio===p&&t.status!=="Done").length;
                const ptWO=workOrders.filter(w=>w.portfolio===p&&(w.status==="Open"||w.status==="In Progress")).length;
                return (
                  <div key={p} style={S.card(meta.color)}>
                    <div style={S.row}>
                      <div>
                        <div style={{fontSize:"12px",fontWeight:700,color:"#f0f6fc",fontFamily:FF}}>{p}</div>
                        <div style={S.meta()}>{meta.sub}</div>
                      </div>
                      <span style={S.badge(delta>=0?"rgba(16,185,129,0.12)":"rgba(248,113,113,0.12)",delta>=0?"#10b981":"#f87171")}>{meta.occ}% occ</span>
                    </div>
                    <div style={{marginTop:"8px"}}>
                      <div style={S.row}>
                        <span style={S.meta()}>{Math.round(meta.units*meta.occ/100)}/{meta.units} units</span>
                        <span style={S.meta(delta>=0?"#10b981":"#f87171")}>{delta>=0?"+":""}{delta}% vs bud</span>
                      </div>
                      <div style={S.bar}><div style={S.barFill(meta.occ,meta.color)}/></div>
                    </div>
                    <div style={S.metaRow}>
                      <span style={S.meta()}>GPR: {fmt$(meta.gpr)}</span>
                      <span style={S.meta()}>NOI: {fmt$(meta.noi)}</span>
                      <span style={S.meta(ptTk>5?"#fbbf24":"#4b5563")}>{ptTk} tasks</span>
                      <span style={S.meta(ptWO>3?"#f87171":"#4b5563")}>{ptWO} WOs</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
        <div style={S.secTitle}>High Priority Open Tasks</div>
        {pf(tasks).filter(t=>t.priority==="High"&&t.status!=="Done").slice(0,6).map(t=>(
          <div key={t.id} style={{...S.iCard(false), display:"flex", alignItems:"center", gap:"8px"}}>
            <button style={S.stsBtn(STS_CLR[t.status])} onClick={()=>cycleTask(t.id,t.status)}>{STS_ICN[t.status]}</button>
            <div style={{flex:1}}>
              <div style={{fontSize:"12px",fontWeight:600,color:"#e6edf3",fontFamily:FF}}>{t.title}</div>
              <div style={S.metaRow}>
                {activePort==="All"&&<span style={S.badge(`${portColor(t.portfolio)}18`,portColor(t.portfolio))}>{t.portfolio}</span>}
                <span style={S.meta()}>{t.category}</span>
                <span style={S.meta()}>👤 {t.assignee}</span>
              </div>
            </div>
            <span style={{fontSize:"9px",fontWeight:700,color:"#f87171",fontFamily:FFM}}>HIGH</span>
          </div>
        ))}
      </div>
    );
  }

  function renderTasks() {
    const filtered = pf(tasks)
      .filter(t=>(tCat==="All"||t.category===tCat)&&(tStat==="All"||t.status===tStat))
      .sort((a,b)=>{
        if(tSort==="priority") return PRIORITIES.indexOf(a.priority)-PRIORITIES.indexOf(b.priority);
        if(tSort==="status")   return TASK_STATS.indexOf(a.status)-TASK_STATS.indexOf(b.status);
        if(tSort==="portfolio") return PORT_NAMES.indexOf(a.portfolio)-PORT_NAMES.indexOf(b.portfolio);
        return 0;
      });
    return (
      <div>
        <div style={S.fRow}>
          <select style={S.sel} value={tCat}  onChange={e=>setTCat(e.target.value)}><option value="All">All Categories</option>{TASK_CATS.map(c=><option key={c}>{c}</option>)}</select>
          <select style={S.sel} value={tStat} onChange={e=>setTStat(e.target.value)}><option value="All">All Statuses</option>{TASK_STATS.map(s=><option key={s}>{s}</option>)}</select>
          <select style={S.sel} value={tSort} onChange={e=>setTSort(e.target.value)}><option value="priority">Priority</option><option value="status">Status</option><option value="portfolio">Portfolio</option></select>
          <span style={{...S.meta(),marginLeft:"auto",marginRight:"8px"}}>{filtered.length} tasks</span>
          <button style={S.addBtn} onClick={()=>openModal("task")}>+ Add Task</button>
        </div>
        {filtered.map(t=>{
          const done=t.status==="Done", cc=CAT_CLR[t.category]||"#8b949e", show=expanded[t.id];
          return (
            <div key={t.id} style={S.iCard(done)}>
              <div style={{display:"flex",alignItems:"flex-start",gap:"8px"}}>
                <button style={S.stsBtn(STS_CLR[t.status])} onClick={()=>cycleTask(t.id,t.status)}>{STS_ICN[t.status]}</button>
                <div style={{flex:1}}>
                  <div style={S.iTitle(done)}>{t.title}</div>
                  <div style={S.metaRow}>
                    {activePort==="All"&&<span style={S.badge(`${portColor(t.portfolio)}18`,portColor(t.portfolio))}>{t.portfolio}</span>}
                    <span style={S.badge(`${cc}18`,cc)}>{t.category}</span>
                    <span style={S.meta()}>👤 {t.assignee}</span>
                    {t.due_date&&<span style={S.meta(t.due_date<TODAY&&!done?"#f87171":"#4b5563")}>📅 {t.due_date}</span>}
                    <span style={S.meta(STS_CLR[t.status])}>{t.status}</span>
                  </div>
                  {t.notes&&<button style={{...S.aBtn("#4b5563"),padding:"3px 0",fontSize:"9px",fontFamily:FFM}} onClick={()=>toggleExp(t.id)}>{show?"▾ hide":"▸ note"}</button>}
                  {show&&t.notes&&<div style={S.noteBox}>{t.notes}</div>}
                </div>
                <span style={{fontSize:"9px",fontWeight:700,color:PRI_CLR[t.priority],fontFamily:FFM,flexShrink:0,marginTop:"2px"}}>{t.priority.toUpperCase()}</span>
              </div>
              <div style={S.aRow}>
                <button style={S.aBtn("#6e7681")} onClick={()=>openModal("task",t)}>Edit</button>
                <button style={S.aBtn("#f87171")} onClick={()=>setDelConfirm({key:"tasks",id:t.id})}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  function renderMeetings() {
    const list = pf(meetings).sort((a,b)=>b.date.localeCompare(a.date));
    return (
      <div>
        <div style={{...S.fRow,justifyContent:"flex-end"}}><button style={S.addBtn} onClick={()=>openModal("meeting")}>+ Add Note</button></div>
        {list.length===0&&<div style={{color:"#4b5563",fontSize:"12px",textAlign:"center",padding:"40px"}}>No meeting notes yet.</div>}
        {list.map(m=>(
          <div key={m.id} style={S.iCard(false)}>
            <div style={S.row}>
              <div>
                <div style={{fontSize:"12px",fontWeight:700,color:"#e6edf3",fontFamily:FF}}>{m.title}</div>
                <div style={S.metaRow}>
                  {activePort==="All"&&<span style={S.badge(`${portColor(m.portfolio)}18`,portColor(m.portfolio))}>{m.portfolio}</span>}
                  <span style={S.meta()}>📅 {m.date}</span>
                </div>
              </div>
              <button style={{...S.aBtn("#6e7681"),fontSize:"9px",fontFamily:FFM}} onClick={()=>toggleExp(m.id)}>{expanded[m.id]?"▾ collapse":"▸ expand"}</button>
            </div>
            {expanded[m.id]&&<div style={S.noteBox}>{m.content}</div>}
            <div style={S.aRow}>
              <button style={S.aBtn("#6e7681")} onClick={()=>openModal("meeting",m)}>Edit</button>
              <button style={S.aBtn("#f87171")} onClick={()=>setDelConfirm({key:"meetings",id:m.id})}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  function renderTenants() {
    const list = pf(tenants).filter(t=>tenStat==="All"||t.status===tenStat);
    return (
      <div>
        <div style={S.fRow}>
          <select style={S.sel} value={tenStat} onChange={e=>setTenStat(e.target.value)}><option value="All">All Statuses</option>{T_STATUSES.map(s=><option key={s}>{s}</option>)}</select>
          <span style={{...S.meta(),marginLeft:"auto",marginRight:"8px"}}>{list.length} tenants</span>
          <button style={S.addBtn} onClick={()=>openModal("tenant")}>+ Add Tenant</button>
        </div>
        {list.map(t=>(
          <div key={t.id} style={S.iCard(false)}>
            <div style={S.row}>
              <div style={{flex:1}}>
                <div style={{fontSize:"12px",fontWeight:700,color:"#e6edf3",fontFamily:FF}}>{t.name||"—"}</div>
                <div style={S.metaRow}>
                  {activePort==="All"&&<span style={S.badge(`${portColor(t.portfolio)}18`,portColor(t.portfolio))}>{t.portfolio}</span>}
                  <span style={S.meta()}>Unit {t.unit}</span>
                  {t.rent>0&&<span style={S.meta()}>{fmt$(t.rent)}/mo</span>}
                  {t.lease_end&&<span style={S.meta(t.lease_end<TODAY?"#fbbf24":"#4b5563")}>ends {t.lease_end}</span>}
                  {t.renewal_status&&<span style={S.meta(t.renewal_status==="At Risk"?"#f87171":"#4b5563")}>{t.renewal_status}</span>}
                </div>
                {t.notes&&<div style={{...S.meta(),marginTop:"3px",fontFamily:FFM}}>{t.notes}</div>}
              </div>
              <span style={S.badge(`${T_CLR[t.status]}18`,T_CLR[t.status])}>{t.status}</span>
            </div>
            <div style={S.aRow}>
              <button style={S.aBtn("#6e7681")} onClick={()=>openModal("tenant",t)}>Edit</button>
              <button style={S.aBtn("#f87171")} onClick={()=>setDelConfirm({key:"tenants",id:t.id})}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  function renderMaintenance() {
    const list = pf(workOrders)
      .filter(w=>(wkStat==="All"||w.status===wkStat)&&(wkPri==="All"||w.priority===wkPri))
      .sort((a,b)=>M_PRIS.indexOf(a.priority)-M_PRIS.indexOf(b.priority));
    return (
      <div>
        <div style={S.fRow}>
          <select style={S.sel} value={wkStat} onChange={e=>setWkStat(e.target.value)}><option value="All">All Statuses</option>{M_STATS.map(s=><option key={s}>{s}</option>)}</select>
          <select style={S.sel} value={wkPri}  onChange={e=>setWkPri(e.target.value)}><option value="All">All Priorities</option>{M_PRIS.map(p=><option key={p}>{p}</option>)}</select>
          <span style={{...S.meta(),marginLeft:"auto",marginRight:"8px"}}>{list.length} orders</span>
          <button style={S.addBtn} onClick={()=>openModal("work")}>+ Add Work Order</button>
        </div>
        {list.map(w=>(
          <div key={w.id} style={S.iCard(w.status==="Closed")}>
            <div style={S.row}>
              <div style={{flex:1}}>
                <div style={{fontSize:"12px",fontWeight:700,color:w.status==="Closed"?"#4b5563":"#e6edf3",fontFamily:FF}}>{w.title}</div>
                <div style={S.metaRow}>
                  {activePort==="All"&&<span style={S.badge(`${portColor(w.portfolio)}18`,portColor(w.portfolio))}>{w.portfolio}</span>}
                  {w.unit&&<span style={S.meta()}>Unit: {w.unit}</span>}
                  <span style={S.meta()}>👤 {w.assignee}</span>
                  <span style={S.meta()}>📅 {w.opened}</span>
                </div>
                {w.notes&&<div style={{...S.meta(),marginTop:"3px",fontFamily:FFM}}>{w.notes}</div>}
              </div>
              <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:"4px"}}>
                <span style={{...S.badge(`${M_CLR[w.status]}18`,M_CLR[w.status]),cursor:"pointer"}} onClick={()=>cycleWO(w.id,w.status)} title="Click to advance">{w.status}</span>
                <span style={{fontSize:"9px",fontWeight:700,color:PRI_CLR[w.priority]||"#64748b",fontFamily:FFM}}>{w.priority.toUpperCase()}</span>
              </div>
            </div>
            <div style={S.aRow}>
              <button style={S.aBtn("#6e7681")} onClick={()=>openModal("work",w)}>Edit</button>
              <button style={S.aBtn("#f87171")} onClick={()=>setDelConfirm({key:"workOrders",id:w.id})}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  function renderGuide() {
    const ports = activePort==="All" ? PORT_NAMES : [activePort];
    return (
      <div>
        {ports.map(p=>{
          const g=GUIDE[p], pc=PC[p];
          return (
            <div key={p} style={{marginBottom:"24px"}}>
              {activePort==="All"&&<div style={{fontSize:"10px",fontWeight:700,color:pc.color,marginBottom:"8px",fontFamily:FFM,letterSpacing:"1.5px",textTransform:"uppercase"}}>{p}</div>}
              <div style={{...S.card(pc.color), marginBottom:"8px"}}>
                <div style={{fontSize:"11px",color:"#6e7681",lineHeight:1.65,fontFamily:FFM}}>{g.overview}</div>
                <div style={S.metaRow}>
                  {g.team.map((m,i)=>(
                    <span key={i} style={{fontSize:"9px",background:"#161b22",color:"#6e7681",borderRadius:"3px",padding:"2px 6px",fontFamily:FFM}}>
                      <span style={{color:"#4b5563"}}>{m.role}: </span>{m.name}
                    </span>
                  ))}
                </div>
              </div>
              {g.sections.map((sec,i)=>{
                const k=`${p}-${i}`, open=guideSec[k]!==false;
                return (
                  <div key={i} style={S.guideCard}>
                    <div style={S.guideHdr} onClick={()=>toggleSec(k)}>
                      <span>{sec.title}</span>
                      <span style={{color:"#4b5563",fontSize:"10px"}}>{open?"▾":"▸"}</span>
                    </div>
                    {open&&sec.items.map((item,j)=><div key={j} style={S.guideItem}>☐ {item}</div>)}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  }

  function renderModal() {
    if (!modal) return null;
    const { type } = modal;
    const labels = {task:"Task",tenant:"Tenant",work:"Work Order",meeting:"Meeting Note"};
    return (
      <div style={S.ov} onClick={e=>e.target===e.currentTarget&&setModal(null)}>
        <div style={S.mod}>
          <div style={S.mT}>{modal.id?"Edit":"New"} {labels[type]}</div>
          {(type==="task"||type==="work"||type==="meeting") && F("title","Title")}
          {type==="tenant" && F("name","Tenant Name")}
          {F("portfolio","Portfolio","select",PORT_NAMES)}
          {type==="task" && <div style={S.fR2}>{F("category","Category","select",TASK_CATS)}{F("priority","Priority","select",PRIORITIES)}</div>}
          {type==="task" && <div style={S.fR2}>{F("status","Status","select",TASK_STATS)}{F("assignee","Assignee","select",ASSIGNEES)}</div>}
          {type==="task" && F("due_date","Due Date","input",null,"date")}
          {type==="tenant" && <div style={S.fR2}>{F("unit","Unit")}{F("rent","Rent/mo")}</div>}
          {type==="tenant" && <div style={S.fR2}>{F("lease_end","Lease End","input",null,"date")}{F("status","Status","select",T_STATUSES)}</div>}
          {type==="tenant" && F("renewal_status","Renewal Status")}
          {type==="work" && <div style={S.fR2}>{F("unit","Unit / Location")}{F("priority","Priority","select",M_PRIS)}</div>}
          {type==="work" && <div style={S.fR2}>{F("status","Status","select",M_STATS)}{F("assignee","Assignee","select",ASSIGNEES)}</div>}
          {type==="work" && F("opened","Date Opened","input",null,"date")}
          {(type==="task"||type==="tenant"||type==="work") && F("notes","Notes","textarea")}
          {type==="meeting" && F("date","Meeting Date","input",null,"date")}
          {type==="meeting" && F("content","Notes / Agenda","textarea")}
          <div style={S.mBts}>
            <button style={S.bCan} onClick={()=>setModal(null)}>Cancel</button>
            <button style={{...S.bSub, opacity:saving?0.6:1}} onClick={submitModal} disabled={saving}>{saving?"Saving...":modal.id?"Save":"Add"}</button>
          </div>
        </div>
      </div>
    );
  }

  const views = { dashboard:renderDashboard, tasks:renderTasks, meetings:renderMeetings, tenants:renderTenants, maintenance:renderMaintenance, guide:renderGuide };
  const portCounts = PORTFOLIOS.reduce((acc,p)=>{
    acc[p] = (p==="All" ? tasks : tasks.filter(t=>t.portfolio===p)).filter(t=>t.status!=="Done").length;
    return acc;
  },{});

  if (loading) return (
    <div style={{background:"#080c14",height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#6e7681",fontFamily:"system-ui",fontSize:"13px",flexDirection:"column",gap:"8px"}}>
      <div>Loading MH Ops...</div>
      <div style={{fontSize:"10px",opacity:0.5}}>Connecting to database</div>
    </div>
  );

  return (
    <div style={S.root}>
      <style>{css}</style>
      <div style={S.hdr}>
        <div>
          <div style={S.logo}>MH Ops</div>
          <div style={S.logoSub}>Marketplace Homes · Operations Platform</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
          <span style={{...S.meta(),fontSize:"10px"}}>Michael · Admin</span>
          <span style={{...S.meta(),fontSize:"10px"}}>{TODAY}</span>
        </div>
      </div>
      <div style={S.portTabs}>
        {PORTFOLIOS.map(p=>(
          <button key={p} style={S.pTab(activePort===p,p)} onClick={()=>setActivePort(p)}>
            {p}
            {portCounts[p]>0&&<span style={S.pill(p==="All"?"#4b5563":portColor(p))}>{portCounts[p]}</span>}
          </button>
        ))}
      </div>
      <div style={S.modTabs}>
        {MODULES.map(m=>(
          <button key={m.id} style={S.mTab(activeMod===m.id)} onClick={()=>setActiveMod(m.id)}>{m.label}</button>
        ))}
      </div>
      {activePort!=="All" && activeMod!=="guide" && (
        <div style={{padding:"5px 20px",background:"#0d1117",borderBottom:"1px solid #1e2330"}}>
          <span style={{fontSize:"9px",color:"#2a2f3a",fontFamily:FFM,fontStyle:"italic"}}>📋 {GUIDE[activePort]?.overview.split(".")[0]}</span>
        </div>
      )}
      <div style={S.content}>{views[activeMod]()}</div>
      {renderModal()}
      {delConfirm&&(
        <div style={S.ov}>
          <div style={{...S.mod,maxWidth:"300px"}}>
            <div style={S.mT}>Delete this item?</div>
            <div style={{fontSize:"11px",color:"#6e7681",marginBottom:"14px",fontFamily:FFM}}>This can't be undone.</div>
            <div style={S.mBts}>
              <button style={S.bCan} onClick={()=>setDelConfirm(null)}>Cancel</button>
              <button style={S.bDel} onClick={()=>delItem(delConfirm.key,delConfirm.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
