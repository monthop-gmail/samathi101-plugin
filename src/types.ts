export interface Course {
  id: string;
  name: string;
  level: "beginner" | "intermediate" | "advanced";
  duration: string;
  description: string;
}

export interface Branch {
  id: string;
  name: string;
  region: string;
  address: string;
  phone: string;
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  summary: string;
}
