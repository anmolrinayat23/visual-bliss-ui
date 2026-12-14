import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

const TeamMemberDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const teamMembers = {
    "nikhil-sewaramani": {
      name: "Mr. Nikhil Sewaramani",
      role: "Founder & CEO",
      image: "/nikhil-about.jpeg",
      fullDescription: `As the Founder and CEO of Educate Me, I am driven by a vision to revolutionize education accessibility and career readiness for students across India and beyond. With a strong foundation in educational leadership and admissions strategy, I built Educate Me as a mission-led platform empowering learners to make informed academic and career decisions through mentorship, technology, and outcome-driven guidance.

    I combine entrepreneurial passion with strategic insight, with hands-on experience leading MBA admissions across top universities such as Sharda University and Bennett University (The Times Group), I developed deep expertise in student acquisition, academic counseling, and strategic enrollment growth at a PAN India level. 

    Having personally guided thousands of students toward their career goals, I founded Educate Me with a mission far greater than business—to democratize education, provide transparent mentorship, and build a future-ready generation, transforming challenges into opportunities for growth. My journey reflects a commitment to nation-building through education—enabling thousands of aspiring professionals to unlock their potential, secure career-defining opportunities, and step into the global workforce with confidence.

    I am not just building a company; I am building a movement—to educate, empower, and elevate.`,
      achievements: [
        "IIHM Kolkata graduate with international exposure in Portland, USA",
        "5+ years in education leadership at Bennett & Sharda University",
        "Founded Educate-Me to empower young minds and connect talent with opportunity",
        "Personally guided thousands of students toward career goals",
        "Expert in student acquisition and strategic enrollment growth"
      ]
    },
    // "dr-esha-ahirwar": {
    //   name: "Dr. Esha Ahirwar",
    //   role: "Director of Medical Admissions",
    //   image: "/Dr.Eashaa-ahirwar.PNG",
    //   fullDescription: `Dr. Esha Ahirwar is an internationally trained medical graduate whose academic foundation was shaped at the American University of Barbados, School of Medicine, where her education included integrated clinical rotations across multiple teaching hospitals in Chicago. This cross-border training provided her with direct exposure to the U.S. healthcare system and a nuanced understanding of global medical education pathways.\n\nHaving personally navigated U.S. licensing examinations and competitive academic transitions, she brings a clear understanding of the preparation, positioning, and discipline required for international advancement. Her perspective is informed not only by structured training, but by experience within high-performance academic environments.\n\nAs Co-Founder of 4th Ventricle, a peer-driven medical learning platform, Dr. Esha has mentored students through structured exam preparation and strategic clinical progression. Through this work, she recognized that success is rarely a matter of potential — it is often a matter of clarity, direction, and informed guidance at pivotal stages.\n\nHer advisory philosophy blends strategic precision with thoughtful mentorship. She focuses on simplifying complex processes, strengthening professional profiles, and aligning decisions with long-term academic vision. Whether guiding licensing preparation, international applications, or career planning, her commitment remains consistent: cultivating confidence through preparation and credibility through intention.`,
    //   achievements: [
    //     "American University of Barbados graduate",
    //     "Clinical rotations in Chicago teaching hospitals",
    //     "Direct exposure to U.S. healthcare system",
    //     "Mentored students for US licensing exams",
    //     "Co-Founder of 4th Ventricle medical learning platform",
    //     "Expert in global medical education pathways",
    //     "Guides licensing preparation, international applications, and career planning"
    //   ]
    // },
    "dr-awanish-sinha": {
      name: "Dr. Awanish Kumar Sinha",
      role: "Guest Faculty Expert - Finance",
      image: "/pp.jpg",
      fullDescription: `Welcome Dr. Awanish Kumar Sinha, a distinguished academician and seasoned banking and financial services expert, as our esteemed guest lecturer at Educate Me. Dr. Sinha brings over two decades of rich professional experience across the BFSI sector, having held key leadership roles with reputed institutions such as Yes Bank, ABN AMRO, and HDFC Bank.

    A Ph.D. in Finance with extensive expertise in Non-Performing Assets and their impact on financial performance, Dr. Sinha has also made remarkable contributions to academia as a permanent faculty member at Sharda University, where he led critical initiatives in accreditation, curriculum development, and industry-academia collaborations. His work spans diverse domains including corporate banking, treasury management, trade finance, risk management, insurance, and global financial strategies.

    Dr. Sinha is widely recognized as a thought leader, consultant, and motivational trainer, actively associated with national institutions including the National Skill Development Corporation, MSME projects, and AIMA. His publications in SCOPUS-indexed journals and his commitment to building financial acumen among professionals make him an inspiring voice in the industry.`,
      achievements: [
        "Ph.D. in Finance with expertise in Non-Performing Assets",
        "Over two decades in BFSI sector leadership roles",
        "Former leadership positions at Yes Bank, ABN AMRO, and HDFC Bank",
        "Permanent faculty member at Sharda University",
        "Publications in SCOPUS-indexed journals",
        "Associated with NSDC, MSME projects, and AIMA"
      ]

    },
    "shiny-chaturvedi": {
      name: "Ms. Shiny Chaturvedi",
      role: "Administrative Head",
      image: "/shinyy_chaturvedi.png",
      fullDescription: `Educate Me proudly welcomes Ms. Shiny Chaturvedi as the Administrative Head, bringing her research-driven academic perspective and strong educational administration expertise to strengthen institutional excellence and student-focused growth.\n\nMs. Shiny Chaturvedi is a research-oriented education administrator with a strong academic foundation in institutional coordination and scholarly engagement. As a research student and contributor to an ISBN-indexed publication, she brings analytical depth and academic rigor to educational administration.\n\nHer professional experience reflects a commitment to inclusive and community-centered education through social entrepreneurship initiatives and academic outreach programs. She has contributed to educational and social development projects, including institutional collaborations and inclusive learning support.\n\nAs Administrative Head, she oversees academic documentation, operational coordination, and institutional processes, ensuring efficient administration aligned with research-driven and education-focused standards.\n\nCore Competencies\n\nAcademic Research & Scholarly Writing\nEducational Administration & Institutional Coordination\nInclusive & Community-Based Education\nOutreach Program Management\nDocumentation & Academic Compliance\nLeadership & Organizational Skills`,
      achievements: [
        "Academic Research & Scholarly Writing",
        "Educational Administration & Institutional Coordination",
        "Inclusive & Community-Based Education",
        "Outreach Program Management",
        "Documentation & Academic Compliance",
        "Leadership & Organizational Skills",
        "Research student, ISBN-indexed publication contributor",
        "Experience in social entrepreneurship and academic outreach"
      ]
    },
    "dr-vaishali-arora": {
      name: "Dr. Vaishali Arora",
      role: "Visiting Faculty Expert Law & Management",
      image: "/DR VAISHALI ARORA.PNG",
      fullDescription: `We are privileged to welcome Dr. Vaishali Arora, an accomplished legal academic and distinguished expert in Media Law and Women & Criminal Law. A graduate of the University of Delhi in both Commerce and Law, Dr. Arora pursued her LL.M from GGSIP University and went on to achieve her Ph.D. from the prestigious Indian Law Institute, New Delhi. She is also a UGC-NET qualified scholar who has devoted her career to advancing legal education and research.

With nearly a decade of rich academic experience across renowned institutions, Dr. Arora has made significant contributions to legal scholarship through ten research publications recognized in UGC-approved journals and two edited books published by globally reputed publishers such as Bloomsbury and Thomson Reuters. Her areas of expertise encompass Media Law, Women and Criminal Law, Contract Law, and Family Law, making her a leading voice in contemporary legal discourse.

Dr. Arora has not only participated in numerous national and international conferences and training programs but has also successfully organized high-profile academic events in collaboration with premier National Law Universities and international law schools. She has served as a judge in prestigious Moot Court Competitions and as a peer reviewer for reputed legal journals, highlighting her influence in the academic and professional legal fraternity.

A recipient of the Best Paper Presenter Award at the Law Commission of India's CLEA Regional Conference, Dr. Arora is known for her insightful perspectives, impactful teaching methodology, and passion for empowering the next generation of legal professionals.`,
      achievements: [
        "Ph.D. from Indian Law Institute, New Delhi",
        "UGC-NET qualified scholar",
        "10+ research publications in UGC-approved journals",
        "Two edited books with Bloomsbury and Thomson Reuters",
        "Expert in Media Law, Women & Criminal Law, Contract Law",
        "Best Paper Presenter Award at Law Commission of India CLEA Conference"
      ]
    },
    "mrs-shilpa-vishnoi": {
      name: "Mrs. Shilpa Agrawal Vishnoi",
      role: "Expert Guest Faculty - Physics & Student Advisory",
      image: "/shipla.jpg",
      fullDescription: `We are proud to welcome Mrs. Shilpa Agrawal Vishnoi, a visionary educator with over three decades of excellence in Physics education, as an Expert Guest Faculty at Educate Me. A dynamic mentor and lifelong learner, she has been a cornerstone of academic excellence and student empowerment since 1995.

An alumna of the Regional Institute of Education (RIE), Bhopal, and an M.Sc. in Physics from Barkatullah Vishwavidyalaya, Mrs. Vishnoi has dedicated her career to making Physics engaging, relatable, and deeply inspiring. She has served at Carmel Convent School, Bhopal — one of India's top institutions renowned for its world-class education — where she guided senior secondary students toward board and competitive exam success with clarity, confidence, and compassion.

Known for her hands-on approach to Physics experiments, Mrs. Vishnoi has conducted numerous lab sessions, board practicals, and national-level academic evaluations. She has been honored by the Ministry of Human Resource Development (Government of India) for her students' exceptional results in the CBSE Class XII Board Examinations and recognized by the Science Olympiad Foundation for mentoring winners at the national level.

Her impressive list of accolades includes the "Students' Choice Award" (2025 & 2024) by The Sage Group, the "Best Teacher Award" by Mitesh Rathi Group, the "Avantika Gyan Yagya Samman", and recognition by the Ratna Sagar Group for excellence in professional development.

Beyond academics, Mrs. Vishnoi is deeply committed to community growth and holistic education. She has contributed to the National Education Policy (NEP) implementation team, promoted environmental awareness through the School Environment Parliament, and served as Vice President of the Carmel Ex-Students' Association (CESA) — empowering youth for social and academic advancement.

At Educate Me, Mrs. Vishnoi brings her passion for teaching, her deep connection with students, and her belief that every learner has the power to excel. Her mentorship will guide students not only in mastering Physics but also in building confidence, curiosity, and a growth mindset.

Learning with her is more than studying Physics — it's discovering the joy of understanding how the world works.`,
      achievements: [
        "M.Sc. Physics from Barkatullah Vishwavidyalaya",
        "Over three decades of excellence in Physics education",
        "Honored by Ministry of HRD for exceptional CBSE results",
        "Students' Choice Award (2025 & 2024) by The Sage Group",
        "Best Teacher Award by Mitesh Rathi Group",
        "Contributed to NEP implementation team",
        "Vice President of Carmel Ex-Students' Association"
      ]
    },
    "dr-deepa-kumari": {
      name: "Dr. Deepa Kumari",
      role: "Expert Guest Faculty - Corporate Communication & Entrepreneurial Development",
      image: "/dipali.jpg",
      fullDescription: `At Educate Me, we proudly welcome Dr. Deepa Kumari, an accomplished academic leader and innovation-driven mentor with 18+ years of expertise in entrepreneurship development, corporate communication, and strategic leadership.

Dr. Kumari brings an exceptional record from Sharda University, where she has played a pivotal role in nurturing entrepreneurial talent and building real-world business competencies among students. An MBA & Ph.D. scholar, she has designed and taught industry-aligned courses including Social Entrepreneurship, Launch of New Ventures, and Technology & Platform Business Strategy — empowering learners with the mindset and tools to build and lead in the modern business world.

A certified entrepreneurship trainer associated with prestigious bodies like the Wadhwani Foundation, EDI, and the Institution Innovation Council (IIC), Dr. Kumari has mentored countless young innovators. She co-founded the Sharda Entrepreneurial Cell and was a key catalyst in launching the Sharda Launchpad Federation, guiding students from idea to incubation and connecting them with industry experts and investors.

Known for transforming student potential into startup reality, she has hosted impactful sessions featuring industry leaders from NeoStencil, Baluja's, MentorX, and more — building bridges between education and enterprise.

With 20+ research publications, Best Faculty Award recognition, and a career dedicated to fostering confidence, communication, innovation, and leadership — Dr. Kumari is an inspiration for every learner who dreams of building a bold future.

At Educate Me, she will empower students to communicate with clarity, think like entrepreneurs, and step confidently into the corporate world.

We are honored to have her guide our learners toward becoming confident professionals, dynamic entrepreneurs, and future-ready leaders.`,
      achievements: [
        "18+ years expertise in entrepreneurship development",
        "MBA & Ph.D. scholar with 20+ research publications",
        "Certified entrepreneurship trainer with Wadhwani Foundation & EDI",
        "Co-founded Sharda Entrepreneurial Cell",
        "Key catalyst in Sharda Launchpad Federation",
        "Best Faculty Award recognition",
        "Expert in corporate communication and strategic leadership"
      ]
    },
    "dr-avinish": {
      name: "Dr. Avinish",
      role: "Student Mentor & Visiting Faculty",
      image: "/dr-avinish.jpg",
      fullDescription: `Dr. Avinish brings extensive experience as a student mentor and visiting faculty expert, dedicated to holistic student development and academic excellence. With a passion for nurturing young minds, Dr. Avinish has been instrumental in guiding students towards their academic and career goals.

As a dedicated educator and mentor, Dr. Avinish focuses on personalized guidance and support, helping students navigate their educational journeys with confidence and clarity. His approach combines academic rigor with compassionate mentoring, ensuring that each student receives the attention and direction they need to succeed.

With expertise in student development and academic counseling, Dr. Avinish plays a crucial role in shaping the future of our students. His commitment to education and student success makes him an invaluable asset to the Educate Me team, where he continues to inspire and guide the next generation of professionals.`,
      achievements: [
        "Experienced student mentor and visiting faculty",
        "Expert in holistic student development",
        "Dedicated to academic excellence and student success",
        "Personalized guidance and academic counseling",
        "Compassionate mentoring approach",
        "Focus on building student confidence and clarity"
      ]
    },


    // "anirudh-tiwari": {
    //   name: "Mr. Anirudh Tiwari",
    //   role: "Assistant Manager – Admissions",
    //   image: "/Anirudh_Tiwari.jpeg",
    //   fullDescription: `Anirudh Tiwari is an admissions and student engagement professional with over 2 years of experience in counselling, enrollment strategy, and client relationship management. With a strong background in sales and executive roles across organizations like Reliance Insurance, Maxwell Trading, and Techno Task, he brings a consultative and learner-focused approach to the education sector.\n\nAt Educate Me, he plays a key role in driving student enrollment growth through strategic counselling, admissions funnel management, and data-driven conversion strategies. His work emphasizes personalized guidance, career mapping, and building strong relationships with students and parents to support informed academic decisions.\n\nKey Strengths\n\nAdmissions Strategy & Lead Conversion\nStudent Counselling & Career Guidance\nLearner-Centric Communication\nCRM & Data-Driven Follow-ups\nStakeholder Relationship Management\nTeam Coordination & Performance Focus\n\nProfessional Experience\n• 2+ Years of Experience in Sales & Executive Roles\n• Worked with Reliance Insurance, Maxwell Trading & Techno Task\n• Proven record of target achievement and client retention`,
    //   achievements: [
    //     "Admissions Strategy & Lead Conversion",
    //     "Student Counselling & Career Guidance",
    //     "Learner-Centric Communication",
    //     "CRM & Data-Driven Follow-ups",
    //     "Stakeholder Relationship Management",
    //     "Team Coordination & Performance Focus",
    //     "2+ Years of Experience in Sales & Executive Roles",
    //     "Worked with Reliance Insurance, Maxwell Trading & Techno Task",
    //     "Proven record of target achievement and client retention"
    //   ]
    // },
    "kajol-samtani": {
      name: "Ms. Kajol Samtani",
      role: "Academic Excellence Lead",
      image: "/kajol.jpg",
      fullDescription: `Kajol Samtani is an accomplished commerce professional and academic achiever from the Institute for Excellence in Higher Education (IEHE), Bhopal, where she secured 1st Rank in both B.Com (Accounts Hons.) and M.Com (Marketing Management) with distinction.

She has demonstrated exceptional leadership as President of the Commerce Society (2023–24) and Secretary of the Swami Vivekanand Career Guidance Cell, driving impactful student initiatives and institutional growth. Kajol represented her department during the NAAC Inspection and contributed as a Member of the Internal Quality Assurance Cell (IQAC).

Her contributions include organizing flagship events such as Commercio 2k23, the RBI Outreach Program on Financial Stability, and various industry-oriented activities. A recipient of the Shri Chaturbhuj Garg Smriti Padak and multiple Merit Awards, she is recognized for her academic excellence, communication finesse, and organizational acumen.

Fluent in French and certified in Taxation, Kajol blends analytical depth with creativity and professionalism. Her journey exemplifies academic brilliance, leadership excellence, and a passion for continuous learning—values that align perfectly with Educate Me's vision of empowering future-ready leaders.`,
      achievements: [
        "1st Rank in B.Com (Accounts Hons.) and M.Com (Marketing Management)",
        "President of Commerce Society (2023–24)",
        "Secretary of Swami Vivekanand Career Guidance Cell",
        "Member of Internal Quality Assurance Cell (IQAC)",
        "Recipient of Shri Chaturbhuj Garg Smriti Padak",
        "Fluent in French and certified in Taxation",
        "Organized Commercio 2k23 and RBI Outreach Program"
      ]
    },
    //     "sulekha-sarkar": {
    //       name: "Ms. Sulekha Sarkar",
    //       role: "Administrative Supervisor",
    //       image: "/sulekha.jpg",
    //       fullDescription: `Ms. Sulekha Sarkar brings over a decade of experience in student interaction, counselling, and academic administration. With extensive exposure to student support and tutoring, she has successfully guided learners through their educational journeys with patience and precision.

    // Known for her empathetic approach and strong administrative skills, Ms. Sarkar is dedicated to mentoring young minds and helping them realize their full potential. Her patient guidance and deep understanding of student needs make her an exceptional leader in our counseling department, ensuring every student receives personalized attention and support throughout their educational journey.`,
    //       achievements: [
    //         "Over a decade of experience in student counseling and academic administration",
    //         "Expert in guiding educational journeys with empathy and precision",
    //         "Strong administrative skills and dedicated mentoring approach"
    //       ]
    //     },
    //     "sanjana-sharma": {
    //       name: "Mrs.Sanjana Sharma",
    //       role: "Senior Educational Counsellor",
    //       image: "/sajana.jpg",
    // fullDescription: `Mrs. Sanjana Sharma is a passionate and empathetic Senior Educational Counsellor who believes that every student has a unique story waiting to unfold. With years of experience across creative and corporate fields, she brings warmth, understanding, and practical insight to every counselling session.

    // Known for her friendly approach and positive energy, Sanjana helps students discover their strengths, explore their interests, and make confident choices about their education and careers. She blends creativity with guidance, turning challenges into opportunities for growth.

    // At Educate Me, Sanjana’s mission is simple — to inspire learners to believe in themselves and to guide them toward a future filled with purpose, confidence, and success.`,
    // achievements: [
    //   "Passionate and empathetic Senior Educational Counsellor",
    //   "Experienced across creative and corporate fields",
    //   "Helps students discover strengths and make confident educational & career choices"
    // ]

    //     }
  };

  const member = teamMembers[id];

  if (!member) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <Header />
        <main className="pt-20">
          <div className="container mx-auto max-w-4xl py-12 px-6 text-center">
            <h1 className="text-2xl font-bold text-gray-900">Team Member Not Found</h1>
            <Button
              onClick={() => navigate('/about')}
              className="mt-4 bg-orange-500 hover:bg-orange-600 text-white"
            >
              Back to Team
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Header />
      <main className="pt-20">
        <div className="container mx-auto max-w-6xl py-12 px-6">
          {/* Back Button */}
          <Button
            onClick={() => navigate('/about')}
            className="mb-8 bg-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-100 border border-gray-300"
            variant="outline"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Team
          </Button>

          {/* Member Detail Card */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
            <div className="flex flex-col md:flex-row">
              {/* Image Section - Fixed at top */}
              <div className={
                `md:w-2/5 bg-gradient-to-br from-blue-500 to-orange-500 p-8 flex items-start justify-center order-1${member.name === "Dr. Esha Ahirwar" ? " mt-6" : ""}`
              }>
                <div className="w-64 h-64 bg-white rounded-full border-4 border-white shadow-lg overflow-hidden mt-0">
                  <img
                    src={member.image}
                    alt={member.name}
                    className={
                      member.name === "Dr. Esha Ahirwar"
                        ? "w-full object-cover object-center"
                        : "w-full h-full object-cover"
                    }
                    style={
                      member.name === "Dr. Esha Ahirwar"
                        ? { objectPosition: 'center', height: '151%' }
                        : member.name === "Mr. Nikhil Sewaramani"
                          ? { objectPosition: 'center 100%', transform: 'scale(1.18)' }
                          : {}
                    }
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              </div>

              {/* Content Section - Wider now */}
              <div className="md:w-3/5 p-8 order-2">
                <div className="mb-6">
                  <h1 className="text-3xl font-black text-gray-900 mb-2">{member.name}</h1>
                  <p className="text-xl text-orange-500 font-bold mb-4">{member.role}</p>
                  <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-orange-500"></div>
                </div>

                {/* Description */}
                <div className="mb-8">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">About</h2>
                  <div className="text-gray-700 leading-relaxed space-y-4">
                    {member.fullDescription.split('\n\n').map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </div>

                {/* Achievements */}
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Key Achievements</h2>
                  <ul className="space-y-2">
                    {member.achievements.map((achievement, index) => (
                      <li key={index} className="flex items-start">
                        <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-gray-700">{achievement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TeamMemberDetail;
