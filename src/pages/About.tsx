import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnnouncementPopup from "@/components/AnnouncementPopup";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowDown,
  ArrowRight,
  Building2,
  ClipboardCheck,
  Compass,
  Rocket,
  Target,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./About.css";

const About = ({ showFooter = true }) => {
  const navigate = useNavigate();

  const leadershipTeam = [
    {
      id: "nikhil-sewaramani",
      name: "Mr. Nikhil Sewaramani",
      role: "Founder & CEO",
      description: "Visionary education leader transforming career readiness through innovative mentorship and strategic enrollment growth across India.",
      achievement: "IIHM Kolkata graduate with 5+ years leadership at top universities, personally guiding thousands of students to success.",
      avatar: "NS",
      image: "/nikhil-about.jpeg",
      highlight: "Building a movement to educate, empower, and elevate",
      fullDescription: `As the Founder and CEO of Educate Me, I am driven by a vision to revolutionize education accessibility and career readiness for students across India and beyond. With a strong foundation in educational leadership and admissions strategy, I built Educate Me as a mission-led platform empowering learners to make informed academic and career decisions through mentorship, technology, and outcome-driven guidance.`
    },
    // {
    //   id: "dr-esha-ahirwar",
    //   name: "Dr. Esha Ahirwar",
    //   role: "Director of Medical Admissions ",
    //   description: "Internationally trained medical graduate with U.S. clinical exposure and expertise in global medical education pathways.",
    //   achievement: "Co-Founder of 4th Ventricle, mentored students for US licensing exams, clinical rotations in Chicago, American University of Barbados graduate.",
    //   avatar: "EA",
    //   image: "/Dr.Eashaa-ahirwar.PNG",
    //   highlight: "Cultivating confidence and credibility through strategic medical mentorship",
    //   fullDescription: `Dr. Esha Ahirwar is an internationally trained medical graduate whose academic foundation was shaped at the American University of Barbados, School of Medicine, where her education included integrated clinical rotations across multiple teaching hospitals in Chicago. This cross-border training provided her with direct exposure to the U.S. healthcare system and a nuanced understanding of global medical education pathways.\n\nHaving personally navigated U.S. licensing examinations and competitive academic transitions, she brings a clear understanding of the preparation, positioning, and discipline required for international advancement. Her perspective is informed not only by structured training, but by experience within high-performance academic environments.\n\nAs Co-Founder of 4th Ventricle, a peer-driven medical learning platform, Dr. Esha has mentored students through structured exam preparation and strategic clinical progression. Through this work, she recognized that success is rarely a matter of potential — it is often a matter of clarity, direction, and informed guidance at pivotal stages.\n\nHer advisory philosophy blends strategic precision with thoughtful mentorship. She focuses on simplifying complex processes, strengthening professional profiles, and aligning decisions with long-term academic vision. Whether guiding licensing preparation, international applications, or career planning, her commitment remains consistent: cultivating confidence through preparation and credibility through intention.`
    // },
    {
      id: "dr-awanish-sinha",
      name: "Dr. Awanish Kumar Sinha",
      role: "Guest Faculty Expert - Finance",
      description: "Distinguished banking academician with two decades of BFSI leadership and expertise in financial risk management and NPAs.",
      achievement: "Ph.D. in Finance with leadership roles at Yes Bank, ABN AMRO, HDFC Bank, and publications in SCOPUS journals.",
      avatar: "AS",
      image: "/pp.jpg",
      highlight: "Thought leader shaping financial acumen and industry readiness",
      fullDescription: `Welcome Dr. Awanish Kumar Sinha, a distinguished academician and seasoned banking and financial services expert, as our esteemed guest lecturer at Educate Me. Dr. Sinha brings over two decades of rich professional experience across the BFSI sector, having held key leadership roles with reputed institutions such as Yes Bank, ABN AMRO, and HDFC Bank.`
    },
    // {
    //   id: "dr-vaishali-arora",
    //   name: "Dr. Vaishali Arora",
    //   role: "Visiting Faculty Expert Law & Management",
    //   description: "Accomplished legal scholar specializing in Media Law, Women & Criminal Law with extensive research publications.",
    //   achievement: "Ph.D. from Indian Law Institute, UGC-NET scholar with 10+ publications and edited books with global publishers.",
    //   avatar: "VA",
    //   image: "/DR VAISHALI ARORA.PNG",
    //   highlight: "Empowering next-generation legal professionals with excellence",
    //   fullDescription: `We are privileged to welcome Dr. Vaishali Arora, an accomplished legal academic and distinguished expert in Media Law and Women & Criminal Law. A graduate of the University of Delhi in both Commerce and Law, Dr. Arora pursued her LL.M from GGSIP University and went on to achieve her Ph.D. from the prestigious Indian Law Institute, New Delhi.`
    // },
    {
      id: "mrs-shilpa-vishnoi",
      name: "Mrs. Shilpa Agrawal Vishnoi",
      role: "Expert Guest Faculty - Physics & Student Advisory",
      description: "Visionary Physics educator with three decades of excellence, making science engaging and inspiring for generations.",
      achievement: "M.Sc. Physics, honored by Ministry of HRD for exceptional CBSE results and multiple teaching excellence awards.",
      avatar: "SV",
      image: "/shipla.jpg",
      highlight: "Inspiring curiosity and building confident, curious learners",
      fullDescription: `We are proud to welcome Mrs. Shilpa Agrawal Vishnoi, a visionary educator with over three decades of excellence in Physics education, as an Expert Guest Faculty at Educate Me. A dynamic mentor and lifelong learner, she has been a cornerstone of academic excellence and student empowerment since 1995.`
    },
    // {
    //   id: "dr-deepa-kumari",
    //   name: "Dr. Deepa Kumari",
    //   role: "Expert Guest Faculty - Corporate Communication & Entrepreneurial Development",
    //   description: "Innovation-driven mentor with 18+ years expertise in entrepreneurship development and strategic business leadership.",
    //   achievement: "MBA & Ph.D., certified entrepreneurship trainer with Wadhwani Foundation, 20+ research publications.",
    //   avatar: "DK",
    //   image: "/dipali.jpg",
    //   highlight: "Transforming student potential into startup reality",
    //   fullDescription: `At Educate Me, we proudly welcome Dr. Deepa Kumari, an accomplished academic leader and innovation-driven mentor with 18+ years of expertise in entrepreneurship development, corporate communication, and strategic leadership.`
    // },
    {
      id: "kajol-samtani",
      name: "Ms. Kajol Samtani",
      role: "Academic Excellence Lead",
      description: "Academic achiever with exceptional leadership skills and outstanding performance in commerce education.",
      achievement: "1st Rank in B.Com and M.Com with distinction, President of Commerce Society, fluent in French.",
      avatar: "KS",
      image: "/kajol.jpg",
      highlight: "Academic brilliance combined with organizational excellence",
      fullDescription: `Kajol Samtani is an accomplished commerce professional and academic achiever from the Institute for Excellence in Higher Education (IEHE), Bhopal, where she secured 1st Rank in both B.Com (Accounts Hons.) and M.Com (Marketing Management) with distinction.`
    },
    // {
    //   id: "anirudh-tiwari",
    //   name: "Mr. Anirudh Tiwari",
    //   role: "Assistant Manager – Admissions",
    //   description: "Admissions and student engagement professional with 2+ years of experience in counselling, enrollment strategy, and client relationship management.",
    //   achievement: "2+ years in sales & executive roles, worked with Reliance Insurance, Maxwell Trading & Techno Task, proven record of target achievement and client retention.",
    //   avatar: "AT",
    //   image: "/Anirudh_Tiwari.jpeg",
    //   highlight: "Driving student enrollment growth through strategic counselling and data-driven conversion.",
    //   fullDescription: `Anirudh Tiwari is an admissions and student engagement professional with over 2 years of experience in counselling, enrollment strategy, and client relationship management. With a strong background in sales and executive roles across organizations like Reliance Insurance, Maxwell Trading, and Techno Task, he brings a consultative and learner-focused approach to the education sector.\n\nAt Educate Me, he plays a key role in driving student enrollment growth through strategic counselling, admissions funnel management, and data-driven conversion strategies. His work emphasizes personalized guidance, career mapping, and building strong relationships with students and parents to support informed academic decisions.\n\nKey Strengths\n- Admissions Strategy & Lead Conversion\n- Student Counselling & Career Guidance\n- Learner-Centric Communication\n- CRM & Data-Driven Follow-ups\n- Stakeholder Relationship Management\n- Team Coordination & Performance Focus\n\nProfessional Experience\n• 2+ Years of Experience in Sales & Executive Roles\n• Worked with Reliance Insurance, Maxwell Trading & Techno Task\n• Proven record of target achievement and client retention.`
    // },

    // {
    //   id: "shiny-chaturvedi",
    //   name: "Ms. Shiny Chaturvedi",
    //   role: "Administrative Head",
    //   description: "Research-driven education administrator with strong academic and institutional coordination expertise.",
    //   achievement: "Research student, ISBN-indexed publication contributor, experience in social entrepreneurship and academic outreach.",
    //   avatar: "SC",
    //   image: "/shinyy_chaturvedi.png",
    //   highlight: "Strengthening institutional excellence and student-focused growth.",
    //   fullDescription: `Educate Me proudly welcomes Ms. Shiny Chaturvedi as the Administrative Head, bringing her research-driven academic perspective and strong educational administration expertise to strengthen institutional excellence and student-focused growth.\n\nMs. Shiny Chaturvedi is a research-oriented education administrator with a strong academic foundation in institutional coordination and scholarly engagement. As a research student and contributor to an ISBN-indexed publication, she brings analytical depth and academic rigor to educational administration.\n\nHer professional experience reflects a commitment to inclusive and community-centered education through social entrepreneurship initiatives and academic outreach programs. She has contributed to educational and social development projects, including institutional collaborations and inclusive learning support.\n\nAs Administrative Head, she oversees academic documentation, operational coordination, and institutional processes, ensuring efficient administration aligned with research-driven and education-focused standards.\n\nCore Competencies\n- Academic Research & Scholarly Writing\n- Educational Administration & Institutional Coordination\n- Inclusive & Community-Based Education\n- Outreach Program Management\n- Documentation & Academic Compliance\n- Leadership & Organizational Skills`
    // },
    // {
    //   id: "sulekha-sarkar",
    //   name: "Ms. Sulekha Sarkar",
    //   role: "Administrative Supervisor",
    //   description: "Empathetic student counselor with over a decade of experience in academic guidance and mentorship.",
    //   achievement: "Expert in educational journey planning with strong administrative skills and personalized support.",
    //   avatar: "MS",
    //   image: "/sulekha.jpg",
    //   highlight: "Empowering students through personalized guidance",
    //   fullDescription: `Ms. Sulekha Sarkar brings over a decade of experience in student interaction, counselling, and academic administration. With extensive exposure to student support and tutoring, she has successfully guided learners through their educational journeys with patience and precision.`
    // },
    // {
    //   id: "sanjana-sharma",
    //   name: "Mrs. Sanjana Sharma",
    //   role: "Senior Educational Counsellor",
    //   description: "A compassionate counsellor helping students discover their strengths and make confident academic and career choices.",
    //   achievement: "Brings creative and corporate experience with a warm, student-centric counselling approach.",
    //   avatar: "SS",
    //   image: "/sajana.jpg",
    //   highlight: "Inspiring learners with empathy, positivity, and purpose-driven guidance",
    //   fullDescription: `Mrs. Sanjana Sharma is a passionate and empathetic Senior Educational Counsellor who believes that every student has a unique story waiting to unfold. With years of experience across creative and corporate fields, she brings warmth, understanding, and practical insight to every counselling session.

    // Known for her friendly approach and positive energy, Sanjana helps students discover their strengths, explore their interests, and make confident choices about their education and careers. She blends creativity with guidance, turning challenges into opportunities for growth.

    // At Educate Me, Sanjana’s mission is simple — to inspire learners to believe in themselves and to guide them toward a future filled with purpose, confidence, and success.`
    // }

  ];

  const handleReadMore = (memberId) => {
    navigate(`/team/${memberId}`);
  };

  return (
    <div className="about-page min-h-screen">
      <AnnouncementPopup />
      <Header />
      <main className="about-main pt-20">
        <section className="about-hero">
          <div className="about-wrap about-hero-grid">
            <div className="about-hero-media">
              <img src="/home-design/hero-full.jpg" alt="Educate Me students sharing ideas during a group guidance session" fetchPriority="high" />
              <div className="about-image-label"><span>Educate Me · Student mentorship</span><strong>Guidance starts with listening.</strong></div>
            </div>
            <div className="about-hero-copy">
              <span className="about-eyebrow">About Educate Me</span>
              <h1>Education is personal. <span>Guidance should be too.</span></h1>
              <p>We help students and families choose courses, compare university options and move through admissions with personal support.</p>
              <div className="about-hero-actions">
                <Button className="about-primary-button" onClick={() => navigate("/session")}>Talk to our team <ArrowRight aria-hidden="true" /></Button>
                <a className="about-hero-link" href="#about-team">Meet the people <ArrowDown aria-hidden="true" /></a>
              </div>
              <ul className="about-quick-points">
                <li><Compass aria-hidden="true" /> Course guidance</li>
                <li><Building2 aria-hidden="true" /> University options</li>
                <li><ClipboardCheck aria-hidden="true" /> Admission support</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="about-steps-section" aria-label="Our guidance approach">
          <div className="about-wrap">
            <div className="about-steps">
              <article className="about-step"><span className="about-step-number">01 / LISTEN</span><h2>Understand the student</h2><p>Start with interests, goals and what matters to the family.</p></article>
              <article className="about-step"><span className="about-step-number">02 / EXPLORE</span><h2>Compare real options</h2><p>Look across courses, universities and possible pathways.</p></article>
              <article className="about-step"><span className="about-step-number">03 / PLAN</span><h2>Take the next step</h2><p>Get practical help with applications and admissions.</p></article>
            </div>
          </div>
        </section>

        <section className="about-purpose">
          <div className="about-wrap">
            <div className="about-purpose-heading">
              <div><span className="about-eyebrow">What guides our work</span><h2>Every learner deserves a route that fits.</h2></div>
              <p>We put student strengths and goals at the centre of every conversation, helping turn uncertainty into a practical plan.</p>
            </div>
            <div className="about-purpose-grid">
              <article className="about-purpose-card">
                <div className="about-purpose-kicker"><span>01 · OUR VISION</span><Target aria-hidden="true" /></div>
                <div><h3>A future shaped around potential.</h3><p>A student-centred education ecosystem where every learner can discover their strengths, make confident choices and build a future that fits.</p></div>
              </article>
              <article className="about-purpose-card mission">
                <div className="about-purpose-kicker"><span>02 · OUR MISSION</span><Rocket aria-hidden="true" /></div>
                <div><h3>Guidance that moves with you.</h3><p>Identify and nurture potential with personal guidance, relevant university pathways and practical support from planning through admission.</p></div>
              </article>
            </div>
          </div>
        </section>

        <section className="about-team" id="about-team">
          <div className="about-wrap">
            <div className="about-team-heading">
              <div><span className="about-eyebrow">The people behind the guidance</span><h2>Meet the Educate Me team.</h2></div>
              <p>Educators and mentors who help students turn questions into a practical plan.</p>
            </div>
            <div className="about-team-grid">
              {leadershipTeam.map((member) => (
                <Card key={member.id} className="about-team-card">
                  <div className={`about-team-photo ${member.id === "nikhil-sewaramani" ? "about-team-photo-nikhil" : ""}`}>
                    <img
                      src={member.image}
                      alt={member.name}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.hidden = true;
                        event.currentTarget.parentElement?.classList.add("image-missing");
                      }}
                    />
                    <span className="about-team-avatar" aria-hidden="true">{member.avatar}</span>
                    <div className="about-team-overlay"><span>{member.role}</span><h3>{member.name}</h3></div>
                  </div>
                  <div className="about-team-details">
                    <p>{member.description}</p>
                    <p className="about-team-achievement">{member.achievement}</p>
                    <Button className="about-read-more" onClick={() => handleReadMore(member.id)}>Read full profile <ArrowRight aria-hidden="true" /></Button>
                  </div>
                </Card>
              ))}
            </div>
            <div className="about-cta">
              <div><span className="about-cta-label">Start with a conversation</span><h2>Let’s make your next step clearer.</h2><p>Tell us what you are considering and we’ll help you explore the options.</p></div>
              <Button className="about-primary-button" onClick={() => navigate("/session")}>Book free counselling <ArrowRight aria-hidden="true" /></Button>
            </div>
          </div>
        </section>
      </main>
      {showFooter && <Footer />}
    </div>
  );
};

export default About;
