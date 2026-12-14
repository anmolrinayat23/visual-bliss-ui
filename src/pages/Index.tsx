import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  Cpu,
  GraduationCap,
  HeartPulse,
  MessageSquareText,
  Palette,
  Phone,
  PlayCircle,
  Scale,
  Star,
} from "lucide-react";
import AnnouncementPopup from "@/components/AnnouncementPopup";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import GoogleReviews from "@/components/GoogleReviews";
import SuccessStories from "@/components/SuccessStories";
import IqArenaSpotlight from "@/components/iq-arena/IqArenaSpotlight";
import "./Index.css";

function HomeHero() {
  return (
    <section className="hero" id="hero">
      <picture className="hero-bg">
        <source media="(max-width:767px)" srcSet="/home-design/hero-mobile.jpg" />
        <img src="/home-design/hero-full.jpg" alt="Educate Me students working on their college plans" fetchPriority="high" />
      </picture>
      <div className="container">
        <div className="content">
          <span className="pill">Admissions 2027 open · Free counselling</span>
          <h1>The right course.<br /><span>The right college.</span></h1>
          <p className="lead">Free counselling, the EM-MAT test and one-to-one mentors to help you get admission with confidence.</p>
          <div className="ctas">
            <Link className="btn btn-primary" to="/session">Book free counselling <ArrowRight aria-hidden="true" /></Link>
            <a className="btn btn-glass" href="#how"><PlayCircle aria-hidden="true" />How it works</a>
          </div>
          <div className="trust">
            <div className="faces" aria-hidden="true">
              <img src="/home-design/students/s10.jpg" alt="" />
              <img src="/home-design/students/s16.jpg" alt="" />
              <img src="/home-design/students/s13.jpg" alt="" />
              <img src="/home-design/students/s02.jpg" alt="" />
            </div>
            <div><span className="stars" aria-label="5 out of 5 stars"><Star /><Star /><Star /><Star /><Star /></span><b>Trusted by students &amp; parents</b></div>
          </div>
        </div>
      </div>
      <div className="hero-stats">
        <div className="container"><div className="bar">
          <div><b>27</b><span>Students placed in 2026</span></div>
          <div><b>Tier 1 &amp; 2</b><span>B-schools they joined</span></div>
          <div><b>26+</b><span>Courses we guide for</span></div>
          <div><b>3</b><span>Branches: Bhopal, Pune, Noida</span></div>
        </div></div>
      </div>
    </section>
  );
}

function CollegeLogos() {
  const colleges = [
    ["Great Lakes", "/home-design/colleges/great-lakes.png"],
    ["NMIMS", "/home-design/colleges/nmims.png"],
    ["SOIL", "/home-design/colleges/soil.jpg"],
    ["SIBM", "/home-design/colleges/sibm.jpeg"],
    ["GL Bajaj", "/home-design/colleges/gl-bajaj.jpeg"],
    ["LBSIM", "/home-design/colleges/lbsim.jpeg"],
    ["Jaipuria", "/home-design/colleges/jaipuria.jpeg"],
    ["IILM", "/home-design/colleges/iilm.jpeg"],
  ];

  return (
    <div className="logos" id="universities">
      <div className="container">
        <p>Our students are now studying at</p>
        <div className="logo-row">{colleges.map(([name, src]) => <img key={name} src={src} alt={name} loading="lazy" />)}</div>
      </div>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { number: "01", icon: MessageSquareText, title: "Talk to a counsellor", copy: "A free one-to-one session about your scores, goals, budget and preferred cities." },
    { number: "02", icon: BookOpen, title: "Take the EM-MAT", copy: "Explore the courses and colleges that could fit your aptitude and interests." },
    { number: "03", icon: GraduationCap, title: "Get your admission", copy: "Get support with applications and interviews as you move toward your first day." },
  ];

  return (
    <section id="how">
      <div className="container">
        <div className="head"><span className="eyebrow">How it works</span><h2>From confusion to admission in three steps</h2></div>
        <div className="how">{steps.map(({ number, icon: Icon, title, copy }) => (
          <article className="card" key={number}>
            <span className="num" aria-hidden="true">{number}</span>
            <span className="ic"><Icon aria-hidden="true" /></span>
            <div><h3>{title}</h3><p>{copy}</p></div>
          </article>
        ))}</div>
      </div>
    </section>
  );
}

function PopularCourses() {
  const [expanded, setExpanded] = useState(false);
  const courses = [
    ["MBA", BriefcaseBusiness], ["PGDM", BarChart3], ["BBA", BarChart3], ["B.Tech", Cpu],
    ["BBA-LLB", Scale], ["Design", Palette], ["BCA", Cpu], ["BSc Nursing", HeartPulse],
  ] as const;

  return (
    <section id="courses">
      <div className="container">
        <div className="head"><span className="eyebrow">Courses</span><h2>Popular courses</h2><p>We guide students across 26+ undergraduate and postgraduate programs.</p></div>
        <div className={`chips${expanded ? " expanded" : ""}`}>
          {courses.map(([name, Icon]) => <Link to="/courses" className="chip" key={name}><span className="ci"><Icon aria-hidden="true" /></span>{name}</Link>)}
        </div>
        <div className="center">
          <button className="link" type="button" data-course-toggle onClick={() => setExpanded((value) => !value)}>
            {expanded ? "Show fewer courses" : "View all courses"} <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

function HomeCallout() {
  return (
    <section className="cta" id="contact">
      <div className="container"><div className="cta-box">
        <img src="/home-design/campus-night.jpg" alt="Campus at dusk" loading="lazy" />
        <h2>Not sure which course or college is right for you?</h2>
        <p>Talk to a counsellor for free and leave with a clear plan.</p>
        <div className="btns"><Link className="btn btn-primary" to="/session">Book free session <ArrowRight aria-hidden="true" /></Link><a className="btn btn-glass" href="tel:+917974163158"><Phone aria-hidden="true" />+91 79741 63158</a></div>
      </div></div>
    </section>
  );
}

function MobileActionBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight * 0.7);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);

  return <div className={`m-bar${visible ? " show" : ""}`}><a className="btn btn-outline" href="tel:+917974163158"><Phone aria-hidden="true" />Call</a><Link className="btn btn-primary" to="/session">Book free session</Link></div>;
}

const Index = () => (
  <div id="educate-home">
    <AnnouncementPopup />
    <div className="home-design">
      <Header transparentOnHome />
      <main>
        <HomeHero />
        <CollegeLogos />
        <HowItWorks />
      </main>
    </div>
    <SuccessStories />
    <div className="home-design"><PopularCourses /></div>
    <IqArenaSpotlight />
    <GoogleReviews />
    <div className="home-design"><HomeCallout /></div>
    <Footer />
    <div className="home-design"><MobileActionBar /></div>
  </div>
);

export default Index;
