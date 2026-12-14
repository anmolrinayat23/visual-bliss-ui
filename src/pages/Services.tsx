import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Compass,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnnouncementPopup from "@/components/AnnouncementPopup";
import counsellingPhoto from "@/assets/counselling.jpg";
import "./Services.css";

type ServicesProps = {
  showFooter?: boolean;
};

const services = [
  {
    number: "01",
    focus: "Planning",
    icon: Compass,
    title: "Student counselling",
    description:
      "Discuss your interests, scores, budget and preferred city, then leave with a clear plan.",
    action: "Book free counselling",
    to: "/session",
    featured: true,
  },
  {
    number: "02",
    focus: "Skills",
    icon: Award,
    title: "Certifications & resources",
    description:
      "Build practical skills with curated resources and certifications for your academic goals.",
    action: "Explore resources",
    to: "/explore",
  },
  {
    number: "03",
    focus: "Admissions",
    icon: GraduationCap,
    title: "Admissions guidance",
    description:
      "Compare programs and universities, prepare your application and understand what comes next.",
    action: "Explore courses",
    to: "/courses",
  },
];

const Services = ({ showFooter = true }: ServicesProps) => (
  <div className="services-page">
    <AnnouncementPopup />
    <Header />

    <main className="services-main">
      <section className="services-hero" aria-labelledby="services-title">
        <div className="services-wrap services-hero-layout">
          <div className="services-hero-copy">
            <span className="services-eyebrow">Support that moves you forward</span>
            <h1 id="services-title">
              Guidance for your <span>next step.</span>
            </h1>
            <p>
              From course choices to applications, get practical guidance for the
              decisions ahead.
            </p>

            <div className="services-hero-actions">
              <Link className="services-button services-button-primary" to="/session">
                Talk with a counsellor <ArrowUpRight aria-hidden="true" />
              </Link>
              <a className="services-text-link" href="#service-options">
                Explore our support <ArrowDown aria-hidden="true" />
              </a>
            </div>

            <div className="services-proof">
              <BadgeCheck aria-hidden="true" />
              <span>Personal guidance shaped around your goals</span>
            </div>
          </div>

          <div className="services-banner">
            <img
              src={counsellingPhoto}
              alt="A student talking through her education plans with a counsellor"
              fetchPriority="high"
            />
            <span className="services-banner-chip">
              <Sparkles aria-hidden="true" /> One-to-one student support
            </span>
            <div className="services-banner-copy">
              <span>A plan that fits you</span>
              <h2>Good guidance can change what comes next.</h2>
              <p>Find clarity on courses, colleges and the steps between.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="services-options" id="service-options" aria-labelledby="service-options-title">
        <div className="services-wrap">
          <div className="services-options-heading">
            <span className="services-eyebrow">Ways we can help</span>
            <h2 id="service-options-title">Choose the support you need.</h2>
          </div>

          <div className="services-card-grid">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <article
                  className={`services-card${service.featured ? " services-card-featured" : ""}`}
                  key={service.number}
                >
                  <div className="services-card-top">
                    <span>{service.number} / {service.focus}</span>
                    <span className="services-card-icon" aria-hidden="true">
                      <Icon />
                    </span>
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <Link
                    className={`services-card-link${service.featured ? " services-card-link-featured" : ""}`}
                    to={service.to}
                  >
                    {service.action} <ArrowRight aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>

          <aside className="services-cta" aria-label="Book counselling">
            <div>
              <span>A good place to start</span>
              <h2>Need help choosing?</h2>
              <p>Book a free session and map your next step.</p>
            </div>
            <Link className="services-button services-button-primary" to="/session">
              Book a free session <ArrowRight aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>
    </main>

    {showFooter && <Footer />}
  </div>
);

export default Services;
