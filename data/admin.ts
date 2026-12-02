export const platformStats = {
  farmers: 1248,
  buyers: 3672,
  experts: 86,
  products: 524,
  orders: 1982,
  revenue: 4620000,
};

export type UserRole = "Farmer" | "Buyer" | "Expert";
export type UserStatus = "Active" | "Pending" | "Blocked" | "Rejected";

export type AdminUser = {
  id: number;
  name: string;
  role: UserRole;
  email: string;
  phone: string;
  location: string;
  joined: string;
  status: UserStatus;
  listings: number;
};

export const adminUsers: AdminUser[] = [
  {
    id: 1,
    name: "Rahim Uddin",
    role: "Farmer",
    email: "rahim.uddin@example.com",
    phone: "+880 1712-345678",
    location: "Patuakhali",
    joined: "12 Jan 2026",
    status: "Active",
    listings: 6,
  },
  {
    id: 2,
    name: "Mina Begum",
    role: "Farmer",
    email: "mina.begum@example.com",
    phone: "+880 1812-884421",
    location: "Jhalokathi",
    joined: "03 Feb 2026",
    status: "Active",
    listings: 4,
  },
  {
    id: 3,
    name: "Green Field Farm",
    role: "Farmer",
    email: "greenfield@example.com",
    phone: "+880 1911-223344",
    location: "Barishal",
    joined: "21 Feb 2026",
    status: "Pending",
    listings: 0,
  },
  {
    id: 4,
    name: "Abdul Karim",
    role: "Buyer",
    email: "abdul.karim@example.com",
    phone: "+880 1614-778899",
    location: "Dhaka",
    joined: "09 Mar 2026",
    status: "Active",
    listings: 0,
  },
  {
    id: 5,
    name: "Nusrat Jahan",
    role: "Expert",
    email: "nusrat.jahan@example.com",
    phone: "+880 1711-556677",
    location: "Khulna",
    joined: "15 Mar 2026",
    status: "Active",
    listings: 0,
  },
  {
    id: 6,
    name: "Agro Point",
    role: "Buyer",
    email: "agropoint@example.com",
    phone: "+880 1515-990011",
    location: "Khulna",
    joined: "28 Mar 2026",
    status: "Blocked",
    listings: 0,
  },
  {
    id: 7,
    name: "Saiful Alam",
    role: "Expert",
    email: "saiful.alam@example.com",
    phone: "+880 1818-443322",
    location: "Dhaka",
    joined: "02 Apr 2026",
    status: "Pending",
    listings: 0,
  },
  {
    id: 8,
    name: "Fatema Akter",
    role: "Buyer",
    email: "fatema.akter@example.com",
    phone: "+880 1919-112233",
    location: "Chattogram",
    joined: "18 Apr 2026",
    status: "Active",
    listings: 0,
  },
  {
    id: 9,
    name: "SoilCare Traders",
    role: "Buyer",
    email: "soilcare@example.com",
    phone: "+880 1313-667788",
    location: "Dhaka",
    joined: "25 Apr 2026",
    status: "Rejected",
    listings: 0,
  },
  {
    id: 10,
    name: "Jalal Hossain",
    role: "Farmer",
    email: "jalal.hossain@example.com",
    phone: "+880 1414-334455",
    location: "Bogura",
    joined: "06 May 2026",
    status: "Pending",
    listings: 0,
  },
];

export type AdminFarmer = {
  id: number;
  name: string;
  phone: string;
  location: string;
  crops: string;
  land: string;
  joined: string;
  status: "Verified" | "Pending" | "Suspended";
  activity: string;
};

export const adminFarmers: AdminFarmer[] = [
  {
    id: 1,
    name: "Rahim Uddin",
    phone: "+880 1712-345678",
    location: "Patuakhali",
    crops: "Rice, Tomato",
    land: "4.5 acres",
    joined: "12 Jan 2026",
    status: "Verified",
    activity: "Added a new crop listing",
  },
  {
    id: 2,
    name: "Mina Begum",
    phone: "+880 1812-884421",
    location: "Jhalokathi",
    crops: "Eggplant, Chili",
    land: "2 acres",
    joined: "03 Feb 2026",
    status: "Verified",
    activity: "Requested an expert consultation",
  },
  {
    id: 3,
    name: "Green Field Farm",
    phone: "+880 1911-223344",
    location: "Barishal",
    crops: "Rice, Mustard",
    land: "12 acres",
    joined: "21 Feb 2026",
    status: "Pending",
    activity: "Submitted verification documents",
  },
  {
    id: 4,
    name: "Jalal Hossain",
    phone: "+880 1414-334455",
    location: "Bogura",
    crops: "Potato, Maize",
    land: "6 acres",
    joined: "06 May 2026",
    status: "Pending",
    activity: "Created a farmer account",
  },
  {
    id: 5,
    name: "Abdul Karim",
    phone: "+880 1614-778899",
    location: "Patuakhali",
    crops: "Chili, Okra",
    land: "3.2 acres",
    joined: "19 Dec 2025",
    status: "Verified",
    activity: "Updated stock for green chili",
  },
  {
    id: 6,
    name: "Shahin Mia",
    phone: "+880 1717-889900",
    location: "Rangpur",
    crops: "Rice, Wheat",
    land: "8 acres",
    joined: "10 Nov 2025",
    status: "Suspended",
    activity: "Listing flagged for price manipulation",
  },
];

export type ProductStatus = "Approved" | "Pending" | "Rejected";

export type AdminProduct = {
  id: number;
  name: string;
  emoji: string;
  category: string;
  seller: string;
  price: number;
  unit: string;
  stock: string;
  submitted: string;
  status: ProductStatus;
  location?: string;
  quantity?: string;
  color?: string;
  phone?: string;
  email?: string;
  image?: string;
};

export const adminProducts: AdminProduct[] = [
  {
    id: 1,
    name: "Fresh tomatoes",
    emoji: "🍅",
    category: "Vegetables",
    seller: "Rahim Uddin",
    price: 42,
    unit: "kg",
    stock: "120 kg",
    submitted: "12 May 2026",
    status: "Approved",
  },
  {
    id: 2,
    name: "Premium BRRI dhan seed",
    emoji: "🌾",
    category: "Seeds",
    seller: "Green Field Farm",
    price: 78,
    unit: "kg",
    stock: "80 kg",
    submitted: "12 May 2026",
    status: "Pending",
  },
  {
    id: 3,
    name: "Fresh eggplant",
    emoji: "🍆",
    category: "Vegetables",
    seller: "Mina Begum",
    price: 35,
    unit: "kg",
    stock: "65 kg",
    submitted: "11 May 2026",
    status: "Approved",
  },
  {
    id: 4,
    name: "Organic compost",
    emoji: "🌱",
    category: "Fertilizer",
    seller: "SoilCare",
    price: 260,
    unit: "bag",
    stock: "40 bags",
    submitted: "10 May 2026",
    status: "Approved",
  },
  {
    id: 5,
    name: "Fresh green chili",
    emoji: "🌶️",
    category: "Vegetables",
    seller: "Abdul Karim",
    price: 95,
    unit: "kg",
    stock: "35 kg",
    submitted: "09 May 2026",
    status: "Approved",
  },
  {
    id: 6,
    name: "Hybrid cucumber seeds",
    emoji: "🥒",
    category: "Seeds",
    seller: "Agro Point",
    price: 145,
    unit: "pack",
    stock: "25 packs",
    submitted: "08 May 2026",
    status: "Pending",
  },
  {
    id: 7,
    name: "Imported power tiller",
    emoji: "🚜",
    category: "Equipment",
    seller: "Agro Point",
    price: 185000,
    unit: "piece",
    stock: "2 pieces",
    submitted: "07 May 2026",
    status: "Rejected",
  },
  {
    id: 8,
    name: "Sweet mango (Haribhanga)",
    emoji: "🥭",
    category: "Fruits",
    seller: "Jalal Hossain",
    price: 110,
    unit: "kg",
    stock: "90 kg",
    submitted: "06 May 2026",
    status: "Pending",
  },
];

export const productCategories = [
  "Vegetables",
  "Fruits",
  "Seeds",
  "Fertilizer",
  "Equipment",
];

export const orderStatuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export type AdminOrder = {
  id: string;
  buyer: string;
  seller: string;
  items: string;
  total: number;
  payment: "bKash" | "Nagad" | "Card" | "Cash on delivery";
  status: OrderStatus;
  date: string;
  address: string;
};

export const adminOrders: AdminOrder[] = [
  {
    id: "KB-1024",
    buyer: "Abdul Karim",
    seller: "Rahim Uddin",
    items: "Fresh tomatoes · 5 kg",
    total: 210,
    payment: "bKash",
    status: "Processing",
    date: "14 May 2026",
    address: "Mirpur, Dhaka",
  },
  {
    id: "KB-1023",
    buyer: "Fatema Akter",
    seller: "Green Field Farm",
    items: "BRRI dhan seed · 10 kg",
    total: 780,
    payment: "Nagad",
    status: "Shipped",
    date: "14 May 2026",
    address: "Sonadanga, Khulna",
  },
  {
    id: "KB-1022",
    buyer: "SoilCare Traders",
    seller: "Mina Begum",
    items: "Fresh eggplant · 20 kg",
    total: 700,
    payment: "Cash on delivery",
    status: "Delivered",
    date: "13 May 2026",
    address: "Demo Bazar, Jhalokathi",
  },
  {
    id: "KB-1021",
    buyer: "Abdul Karim",
    seller: "Abdul Karim",
    items: "Green chili · 3 kg",
    total: 285,
    payment: "bKash",
    status: "Pending",
    date: "13 May 2026",
    address: "Patuakhali Sadar",
  },
  {
    id: "KB-1020",
    buyer: "Fatema Akter",
    seller: "SoilCare",
    items: "Organic compost · 2 bags",
    total: 520,
    payment: "Card",
    status: "Delivered",
    date: "12 May 2026",
    address: "Agrabad, Chattogram",
  },
  {
    id: "KB-1019",
    buyer: "Green Field Farm",
    seller: "Agro Point",
    items: "Cucumber seeds · 4 packs",
    total: 580,
    payment: "Nagad",
    status: "Cancelled",
    date: "11 May 2026",
    address: "Babuganj, Barishal",
  },
  {
    id: "KB-1018",
    buyer: "Jalal Hossain",
    seller: "Agro Point",
    items: "Power tiller · 1 piece",
    total: 185000,
    payment: "Card",
    status: "Processing",
    date: "10 May 2026",
    address: "Sherpur, Bogura",
  },
  {
    id: "KB-1017",
    buyer: "Mina Begum",
    seller: "Rahim Uddin",
    items: "Fresh tomatoes · 8 kg",
    total: 336,
    payment: "Cash on delivery",
    status: "Delivered",
    date: "09 May 2026",
    address: "Nalchity, Jhalokathi",
  },
];

export type DiseaseRecord = {
  id: number;
  crop: string;
  farmer: string;
  prediction: string;
  confidence: number;
  date: string;
  status: "Pending review" | "Reviewed";
};

export const diseaseRecords: DiseaseRecord[] = [
  {
    id: 1,
    crop: "Rice",
    farmer: "Rahim Uddin",
    prediction: "Bacterial leaf blight",
    confidence: 87,
    date: "14 May 2026",
    status: "Pending review",
  },
  {
    id: 2,
    crop: "Tomato",
    farmer: "Mina Begum",
    prediction: "Early blight",
    confidence: 79,
    date: "14 May 2026",
    status: "Reviewed",
  },
  {
    id: 3,
    crop: "Eggplant",
    farmer: "Abdul Karim",
    prediction: "Leaf spot",
    confidence: 71,
    date: "13 May 2026",
    status: "Pending review",
  },
  {
    id: 4,
    crop: "Chili",
    farmer: "Rahim Uddin",
    prediction: "Anthracnose",
    confidence: 82,
    date: "12 May 2026",
    status: "Reviewed",
  },
  {
    id: 5,
    crop: "Potato",
    farmer: "Jalal Hossain",
    prediction: "Late blight",
    confidence: 90,
    date: "11 May 2026",
    status: "Reviewed",
  },
];

export type DiseaseInfo = {
  id: number;
  name: string;
  crop: string;
  symptoms: string;
  treatment: string;
};

export const diseaseLibrary: DiseaseInfo[] = [
  {
    id: 1,
    name: "Bacterial leaf blight",
    crop: "Rice",
    symptoms: "Yellow to white lesions along leaf edges, wilting seedlings.",
    treatment: "Use resistant varieties, avoid excess nitrogen, drain fields.",
  },
  {
    id: 2,
    name: "Early blight",
    crop: "Tomato",
    symptoms: "Dark concentric spots on lower leaves, yellow halos.",
    treatment:
      "Remove affected leaves, rotate crops, apply approved fungicide.",
  },
  {
    id: 3,
    name: "Late blight",
    crop: "Potato",
    symptoms: "Water-soaked lesions, white fungal growth under leaves.",
    treatment: "Destroy infected plants, improve airflow, use certified seed.",
  },
  {
    id: 4,
    name: "Anthracnose",
    crop: "Chili",
    symptoms: "Sunken dark spots on fruit, decaying tips.",
    treatment:
      "Remove infected fruit, avoid overhead watering, use clean seed.",
  },
];

export type WeatherDistrict = {
  id: number;
  district: string;
  condition: string;
  temp: number;
  rain: number;
  humidity: number;
  updated: string;
};

export const weatherDistricts: WeatherDistrict[] = [
  {
    id: 1,
    district: "Patuakhali",
    condition: "Partly cloudy",
    temp: 29,
    rain: 30,
    humidity: 72,
    updated: "Today, 08:00",
  },
  {
    id: 2,
    district: "Barishal",
    condition: "Light rain",
    temp: 27,
    rain: 65,
    humidity: 81,
    updated: "Today, 08:00",
  },
  {
    id: 3,
    district: "Dhaka",
    condition: "Sunny",
    temp: 33,
    rain: 10,
    humidity: 58,
    updated: "Today, 08:00",
  },
  {
    id: 4,
    district: "Khulna",
    condition: "Cloudy",
    temp: 28,
    rain: 40,
    humidity: 76,
    updated: "Today, 08:00",
  },
  {
    id: 5,
    district: "Rangpur",
    condition: "Thunderstorm",
    temp: 25,
    rain: 80,
    humidity: 88,
    updated: "Today, 08:00",
  },
];

export type CropTip = {
  id: number;
  title: string;
  crop: string;
  season: string;
  tip: string;
};

export const cropTips: CropTip[] = [
  {
    id: 1,
    title: "Check field drainage",
    crop: "Rice",
    season: "Monsoon",
    tip: "Clear drains before heavy rain to prevent waterlogging and root damage.",
  },
  {
    id: 2,
    title: "Delay urea top dressing",
    crop: "Rice",
    season: "Monsoon",
    tip: "Apply urea after heavy rain passes so nutrients are not washed away.",
  },
  {
    id: 3,
    title: "Mulch vegetable beds",
    crop: "Vegetables",
    season: "Summer",
    tip: "Use straw mulch to retain soil moisture and reduce weed growth.",
  },
  {
    id: 4,
    title: "Monitor potato blight",
    crop: "Potato",
    season: "Winter",
    tip: "Inspect leaves after cool, humid nights and remove infected plants early.",
  },
];

export type AdminExpert = {
  id: number;
  name: string;
  role: string;
  area: string;
  phone: string;
  status: "Verified" | "Pending" | "Rejected";
  consultations: number;
};

export const adminExperts: AdminExpert[] = [
  {
    id: 1,
    name: "Dr. Farhana Islam",
    role: "Plant Pathologist",
    area: "Rice and vegetable diseases",
    phone: "+880 1711-101010",
    status: "Verified",
    consultations: 142,
  },
  {
    id: 2,
    name: "Md. Saiful Alam",
    role: "Agriculture Officer",
    area: "Soil health and fertilizer",
    phone: "+880 1711-202020",
    status: "Verified",
    consultations: 98,
  },
  {
    id: 3,
    name: "Nusrat Jahan",
    role: "Horticulture Specialist",
    area: "Fruit and vegetable cultivation",
    phone: "+880 1711-303030",
    status: "Verified",
    consultations: 76,
  },
  {
    id: 4,
    name: "Dr. Anwar Hossain",
    role: "Entomologist",
    area: "Pest management",
    phone: "+880 1711-404040",
    status: "Pending",
    consultations: 0,
  },
  {
    id: 5,
    name: "Shamima Nasrin",
    role: "Agronomist",
    area: "Crop rotation and seeds",
    phone: "+880 1711-505050",
    status: "Pending",
    consultations: 0,
  },
];

export const consultationStatuses = [
  "Open",
  "In progress",
  "Answered",
  "Closed",
] as const;
export type ConsultationStatus = (typeof consultationStatuses)[number];

export type ConsultRequest = {
  id: number;
  farmer: string;
  expert: string;
  topic: string;
  date: string;
  status: ConsultationStatus;
};

export const consultRequests: ConsultRequest[] = [
  {
    id: 1,
    farmer: "Rahim Uddin",
    expert: "Dr. Farhana Islam",
    topic: "Yellow patches on rice leaves",
    date: "14 May 2026",
    status: "Open",
  },
  {
    id: 2,
    farmer: "Mina Begum",
    expert: "Nusrat Jahan",
    topic: "Eggplant fruit dropping",
    date: "14 May 2026",
    status: "In progress",
  },
  {
    id: 3,
    farmer: "Jalal Hossain",
    expert: "Md. Saiful Alam",
    topic: "Soil test and fertilizer plan",
    date: "13 May 2026",
    status: "Answered",
  },
  {
    id: 4,
    farmer: "Abdul Karim",
    expert: "Dr. Farhana Islam",
    topic: "Chili leaf curl prevention",
    date: "12 May 2026",
    status: "Closed",
  },
];

export const complaintStatuses = ["Open", "In progress", "Resolved"] as const;
export type ComplaintStatus = (typeof complaintStatuses)[number];

export type Complaint = {
  id: number;
  from: string;
  role: "Farmer" | "Buyer" | "Expert";
  subject: string;
  message: string;
  priority: "Low" | "Medium" | "High";
  status: ComplaintStatus;
  date: string;
};

export const complaints: Complaint[] = [
  {
    id: 1,
    from: "Abdul Karim",
    role: "Buyer",
    subject: "Order arrived late",
    message:
      "The tomato order KB-1024 was supposed to arrive yesterday. Please check the delivery status.",
    priority: "High",
    status: "Open",
    date: "14 May 2026",
  },
  {
    id: 2,
    from: "Mina Begum",
    role: "Farmer",
    subject: "Product listing not approved",
    message:
      "My eggplant listing has been pending for two days. I would like to know what is missing.",
    priority: "Medium",
    status: "In progress",
    date: "13 May 2026",
  },
  {
    id: 3,
    from: "Fatema Akter",
    role: "Buyer",
    subject: "Wrong quantity delivered",
    message:
      "I received 4 kg of chili instead of 5 kg. Requesting a partial refund.",
    priority: "High",
    status: "Open",
    date: "13 May 2026",
  },
  {
    id: 4,
    from: "Nusrat Jahan",
    role: "Expert",
    subject: "Consultation request spam",
    message:
      "Several consultation requests look like spam accounts. Please review them.",
    priority: "Medium",
    status: "In progress",
    date: "12 May 2026",
  },
  {
    id: 5,
    from: "Rahim Uddin",
    role: "Farmer",
    subject: "Payment not received",
    message:
      "Order KB-1017 was delivered but the payment has not reached my bKash account.",
    priority: "High",
    status: "Resolved",
    date: "11 May 2026",
  },
  {
    id: 6,
    from: "Green Field Farm",
    role: "Farmer",
    subject: "Need help updating profile",
    message: "How can I update my farm location and contact number?",
    priority: "Low",
    status: "Resolved",
    date: "10 May 2026",
  },
];

export const revenueByMonth = [
  { month: "Dec", revenue: 210000, orders: 84 },
  { month: "Jan", revenue: 280000, orders: 102 },
  { month: "Feb", revenue: 320000, orders: 118 },
  { month: "Mar", revenue: 365000, orders: 134 },
  { month: "Apr", revenue: 410000, orders: 151 },
  { month: "May", revenue: 462000, orders: 172 },
];

export const revenueByYear = [
  { month: "2021", revenue: 1820000, orders: 720 },
  { month: "2022", revenue: 2480000, orders: 980 },
  { month: "2023", revenue: 3150000, orders: 1240 },
  { month: "2024", revenue: 3890000, orders: 1520 },
  { month: "2025", revenue: 4620000, orders: 1982 },
];

export const salesByCategory = [
  { name: "Vegetables", value: 42 },
  { name: "Seeds", value: 24 },
  { name: "Fertilizer", value: 21 },
  { name: "Fruits", value: 8 },
  { name: "Equipment", value: 5 },
];

export const topProducts = [
  { name: "Fresh tomatoes", sold: 320, revenue: 13440 },
  { name: "BRRI dhan seed", sold: 210, revenue: 16380 },
  { name: "Organic compost", sold: 164, revenue: 42640 },
  { name: "Fresh green chili", sold: 148, revenue: 14060 },
  { name: "Hybrid cucumber seeds", sold: 96, revenue: 13920 },
];

export const adminActivities = [
  {
    id: 1,
    text: "Green Field Farm submitted verification documents",
    time: "12 min ago",
    type: "farmer",
  },
  {
    id: 2,
    text: "New product listing waiting for approval: Sweet mango",
    time: "35 min ago",
    type: "product",
  },
  {
    id: 3,
    text: "Order KB-1024 payment confirmed via bKash",
    time: "1 hour ago",
    type: "order",
  },
  {
    id: 4,
    text: "High priority complaint received from Abdul Karim",
    time: "2 hours ago",
    type: "complaint",
  },
  {
    id: 5,
    text: "Dr. Anwar Hossain requested expert verification",
    time: "3 hours ago",
    type: "expert",
  },
  {
    id: 6,
    text: "Rice disease cases increased by 8% this week",
    time: "5 hours ago",
    type: "disease",
  },
];
