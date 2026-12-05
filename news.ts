export type Article = {
  id: string; category: string; time: string; title: string; excerpt: string;
  author: string; image: string; featured?: boolean; sponsored?: boolean;
};
export const articles: Article[] = [
  { id:"india-growth", category:"National", time:"12 min ago", title:"India’s next growth chapter: innovation, infrastructure and opportunity", excerpt:"A closer look at the policy choices, new businesses and public investments shaping the country’s next decade.", author:"News Desk", image:"/images/india.svg", featured:true },
  { id:"climate-cities", category:"World", time:"35 min ago", title:"Cities rethink climate resilience as extreme weather reshapes urban life", excerpt:"Local governments are investing in early-warning systems, greener streets and stronger public infrastructure.", author:"International Desk", image:"/images/city.svg" },
  { id:"digital-learning", category:"Education", time:"1 hour ago", title:"Digital learning moves beyond screens into practical, skills-first classrooms", excerpt:"Educators are combining technology with hands-on projects to prepare students for changing careers.", author:"Education Desk", image:"/images/education.svg" },
  { id:"market-watch", category:"Business", time:"2 hours ago", title:"Small businesses look to digital tools to reach customers beyond their neighbourhood", excerpt:"Affordable payments, online storefronts and better logistics are changing how local firms grow.", author:"Business Desk", image:"/images/business.svg" },
  { id:"science-health", category:"Science", time:"3 hours ago", title:"Research teams collaborate on cleaner energy storage solutions", excerpt:"New materials could help make renewable power more reliable throughout the day.", author:"Science Desk", image:"/images/science.svg" },
  { id:"sports-final", category:"Sports", time:"4 hours ago", title:"A new generation of athletes brings fresh energy to the national sporting scene", excerpt:"Grassroots academies and better access to coaching are widening the talent pipeline.", author:"Sports Desk", image:"/images/sports.svg" }
];
export const categories = ["India","World","Politics","Business","Technology","Education","Sports","Entertainment","Lifestyle","Science"];
