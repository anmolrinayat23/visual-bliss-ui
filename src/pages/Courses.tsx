"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnnouncementPopup from "@/components/AnnouncementPopup";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowDown,
  ArrowRight,
  Atom,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  Code2,
  Cpu,
  GraduationCap,
  HeartPulse,
  Palette,
  PenTool,
  Scale,
  Search,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Courses.css";

const courseCategoryIcon = (category) => {
  switch (category) {
    case "Management": return BriefcaseBusiness;
    case "LAW": return Scale;
    case "LIBERAL ARTS": return BookOpen;
    case "Commerce": return BarChart3;
    case "Design": return Palette;
    case "Engineering": return Cpu;
    case "Arts": return PenTool;
    case "Sciences": return Atom;
    case "Computing": return Code2;
    case "Medical Science": return HeartPulse;
    default: return GraduationCap;
  }
};

const Courses = ({ showFooter = true }) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sequenceMode, setSequenceMode] = useState(false);
  const [currentSequenceIndex, setCurrentSequenceIndex] = useState(0);
  const [sequenceCourses, setSequenceCourses] = useState([]);
  const navigate = useNavigate();

  const courses = [
    {
      title: "MBA",
      description:
        "Master of Business Administration for strategic leadership and advanced management skills.",
      buttonText: "Apply Now",
      category: "Management",
      image: "/mba_new.jpeg"
    },
    {
      title: "PGDM",
      description:
        "Management program bridging theory with practice through case-based learning and leadership workshops.",
      buttonText: "Apply Now",
      category: "Management",
      image: "/pgdm_new.jpeg"
    },
    {
      title: "BBA",
      description:
        "Business administration program focusing on global markets, management strategies, and entrepreneurship.",
      buttonText: "Apply Now",
      category: "Management",
      image: "/bba_new.jpeg"
    },
    {
      title: "BA-LLB",
      description:
        "A comprehensive five-year integrated course combining liberal arts with legal studies to build skilled advocates with strong analytical foundations.",
      buttonText: "Apply Now",
      category: "LAW",
      image: "/bb.jpg"
    },
    {
      title: "BBA-LLB",
      description:
        "A dynamic legal program blending business acumen with legal expertise, preparing students for corporate, litigation, and policy careers.",
      buttonText: "Apply Now",
      category: "LAW",
      image: "/bba.jpg"
    },
    {
      title: "LLM",
      description:
        "Advanced legal education designed for graduates seeking specialization, research depth, and professional excellence in the legal domain.",
      buttonText: "Apply Now",
      category: "LAW",
      image: "/llm.jpg"
    },
    {
      title: "BA LIBERAL ARTS",
      description:
        "An interdisciplinary program that encourages intellectual curiosity, critical inquiry, and holistic development across humanities, social sciences, and modern disciplines.",
      buttonText: "Apply Now",
      category: "LIBERAL ARTS",
      image: "/art-law.png"
    },
    {
      title: "B.Com",
      description:
        "Commerce degree for accounting, finance, taxation, and business analytics careers.",
      buttonText: "Apply Now",
      category: "Commerce",
      image: "/bcom_new.jpeg"
    },
    {
      title: "Designing",
      description:
        "Creative program for fashion, interior, and graphic design with focus on visual communication.",
      buttonText: "Apply Now",
      category: "Design",
      image: "/bdesign_new.jpeg"
    },     
    {
      title: "M Design",
      description:
        "A postgraduate design pathway for innovators ready to push boundaries, explore emerging technologies, and shape tomorrow's user experiences.",
      buttonText: "Apply Now",
      category: "Design",
      image: "/m-d.jpg"
    },
    {
      title: "B.Tech",
      description:
        "Engineering program with hands-on learning in AI, data science, electronics, and mechanical systems.",
      buttonText: "Apply Now",
      category: "Engineering",
      image: "/btech_new.jpeg"
    },
    {
      title: "BA",
      description:
        "Arts program nurturing analytical thinking and communication skills for media, education, and civil services.",
      buttonText: "Apply Now",
      category: "Arts",
      image: "/ba_new.jpeg"
    },
    {
      title: "B.Sc",
      description:
        "Science program fostering scientific temperament through physics, chemistry, biology, and computer science.",
      buttonText: "Apply Now",
      category: "Sciences",
      image: "/BSC.png"
    },
    {
      title: "M.Sc",
      description:
        "A postgraduate science program focused on analytical skills, research excellence, and advanced scientific knowledge across specialized domains.",
      buttonText: "Apply Now",
      category: "Sciences",
      image: "/msc.jpg"
    },
    {
      title: "BCA",
      description:
        "IT program developing expertise in programming, software design, and database management.",
      buttonText: "Apply Now",
      category: "Computing",
      image: "/bca_new.jpeg"
    },
    {
      title: "MCA",
      description:
        "Advanced computing program with AI, machine learning, cybersecurity, and full-stack development.",
      buttonText: "Apply Now",
      category: "Computing",
      image: "/mca_new.jpeg"
    },
    {
      title: "MA",
      description:
        "Advanced arts program emphasizing research and critical thinking for academic and creative professions.",
      buttonText: "Apply Now",
      category: "Arts",
      image: "/ma_new.jpeg"
    },
    {
      title: "M.Tech",
      description:
        "Advanced engineering training with specialized coursework and research projects for technological innovation.",
      buttonText: "Apply Now",
      category: "Engineering",
      image: "/mtech_new.jpeg"
    },
    {
      title: "Architecture",
      description:
        "Program integrating creativity, technology, and sustainability for urban planning and environmental design.",
      buttonText: "Apply Now",
      category: "Design",
      image: "/barch_new.jpeg"
    },
    {
      title: "BMS",
      description:
        "Management studies foundation for organizational behavior, marketing, and strategic management.",
      buttonText: "Apply Now",
      category: "Management",
      image: "/bms_new.jpeg"
    },
    {
      title: "BPT",
      description:
        "Physiotherapy program focusing on movement science, rehabilitation, and therapeutic practices.",
      buttonText: "Apply Now",
      category: "Medical Science",
      image: "/bpt_new.jpeg"
    },
    {
      title: "BSc Nursing",
      description:
        "Undergraduate nursing program focusing on clinical skills, patient care, and healthcare practices.",
      buttonText: "Apply Now",
      category: "Medical Science",
      image: "/bscnursing_new.jpeg"
    },
    {
      title: "MBBS (MD)",
      description:
        "Bachelor of Medicine, Bachelor of Surgery (MBBS) program for comprehensive medical education and clinical training.",
      buttonText: "Apply Now",
      category: "Medical Science",
      image: "/MBBS.png"
    },
    {
      title: "M-Pharma",
      description:
        "Master of Pharmacy program for advanced pharmaceutical education and research.",
      buttonText: "Apply Now",
      category: "Medical Science",
      image: "/Mpharma.png"
    },
    {
      title: "B-Pharma",
      description:
        "Bachelor of Pharmacy program for foundational pharmaceutical education and practice.",
      buttonText: "Apply Now",
      category: "Medical Science",
      image: "/Bpharma.png"
    },
    {
      title: "Forensic Sciences",
      description:
        "Bachelor of Forensic Sciences program for foundational forensic education and practice.",
      buttonText: "Apply Now",
      category: "Medical Science",
      image: "/forensic.png"
    },
  ];

  // Get unique categories for filtering
  const categories = ["All", ...new Set(courses.map((course) => course.category))];

  // Filter courses based on selected category
  const filteredCourses = courses.filter((course) => {
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = !query || `${course.title} ${course.category} ${course.description}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  // Handle title click for sequence mode
  const handleTitleClick = (course) => {
    if (sequenceMode) {
      // Add course to sequence if not already present
      if (!sequenceCourses.some(seqCourse => seqCourse.title === course.title)) {
        setSequenceCourses([...sequenceCourses, course]);
      }
    }
  };

  // Start sequence mode
  const startSequenceMode = () => {
    setSequenceMode(true);
    setSequenceCourses([]);
    setCurrentSequenceIndex(0);
  };

  // Exit sequence mode
  const exitSequenceMode = () => {
    setSequenceMode(false);
    setSequenceCourses([]);
    setCurrentSequenceIndex(0);
  };

  // Navigate to next course in sequence
  const nextCourse = () => {
    if (currentSequenceIndex < sequenceCourses.length - 1) {
      setCurrentSequenceIndex(currentSequenceIndex + 1);
    }
  };

  // Navigate to previous course in sequence
  const prevCourse = () => {
    if (currentSequenceIndex > 0) {
      setCurrentSequenceIndex(currentSequenceIndex - 1);
    }
  };

  // Display courses based on mode
  const displayCourses = sequenceMode && sequenceCourses.length > 0 
    ? [sequenceCourses[currentSequenceIndex]] 
    : filteredCourses;

  return (
    <div className="courses-page min-h-screen">
      <AnnouncementPopup />
      <Header />
      <main>
        <section className="courses-hero">
          <div className="courses-shell courses-hero-grid">
            <div className="courses-hero-copy">
              <span className="courses-eyebrow">Find your direction</span>
              <h1>Find a course for your <span>next chapter.</span></h1>
              <p>Explore undergraduate and postgraduate programs across a range of study areas. Search by course or filter by subject to find a place to start.</p>
              <div className="courses-hero-actions">
                <button className="courses-primary-button" type="button" onClick={() => document.getElementById("course-catalog")?.scrollIntoView({ behavior: "smooth" })}>
                  Browse all courses <ArrowDown aria-hidden="true" />
                </button>
                <button className="courses-text-button" type="button" onClick={() => navigate("/session")}>
                  Talk to a counsellor <ArrowRight aria-hidden="true" />
                </button>
              </div>
              <div className="courses-summary">
                <span><GraduationCap aria-hidden="true" /> {courses.length} programs</span>
                <span><BookOpen aria-hidden="true" /> {categories.length - 1} study areas</span>
              </div>
            </div>
            <div className="courses-hero-photo">
              <img src="/home-design/hero-full.jpg" alt="Educate Me students discussing their study plans together" fetchPriority="high" />
              <div className="courses-photo-caption"><span>Course guidance, made personal</span><p>Explore your options with a real plan in mind.</p></div>
            </div>
          </div>
        </section>

        <section className="courses-catalog" id="course-catalog">
          <div className="courses-shell">
            <div className="course-tools">
              <div className="course-tools-top">
                <div className="course-tools-title">
                  <h2>Explore the course catalogue</h2>
                  <p>Search all programs or choose a subject area.</p>
                </div>
                <label className="course-search">
                  <Search aria-hidden="true" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search courses or subjects"
                    aria-label="Search courses"
                  />
                </label>
              </div>

              {!(sequenceMode && sequenceCourses.length > 0) && (
                <div className="course-filters" aria-label="Filter courses by subject">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`filter-chip${selectedCategory === category ? " active" : ""}`}
                      aria-pressed={selectedCategory === category}
                    >
                      {category === "All" ? `All ${courses.length}` : category}
                    </button>
                  ))}
                </div>
              )}
              <p className="course-count" aria-live="polite">Showing {displayCourses.length} {displayCourses.length === 1 ? "course" : "courses"}</p>
            </div>

            {sequenceMode && sequenceCourses.length > 0 && (
              <div className="sequence-indicator" aria-live="polite">
                <div><strong>Sequence mode</strong><span>{sequenceCourses.length} course{sequenceCourses.length === 1 ? "" : "s"} selected</span></div>
                <div className="sequence-controls">
                  {sequenceCourses.map((course, index) => (
                    <span className={index === currentSequenceIndex ? "current" : ""} key={course.title}>{course.title}</span>
                  ))}
                  <button type="button" onClick={prevCourse} disabled={currentSequenceIndex === 0} aria-label="Previous course"><ArrowRight className="sequence-previous" aria-hidden="true" /></button>
                  <button type="button" onClick={nextCourse} disabled={currentSequenceIndex >= sequenceCourses.length - 1} aria-label="Next course"><ArrowRight aria-hidden="true" /></button>
                </div>
              </div>
            )}

            {displayCourses.length > 0 ? (
              <div className="course-grid">
                {displayCourses.map((course, index) => {
                  const CourseIcon = courseCategoryIcon(course.category);
                  return (
                      <Card key={course.title} className="course-card" data-category={course.category}>
                        <div className="course-card-art">
                          <span className="course-card-kicker">PROGRAM&nbsp; {String(index + 1).padStart(2, "0")}</span>
                          <span className="course-card-icon"><CourseIcon aria-hidden="true" /></span>
                          <h3>
                            <button type="button" onClick={() => handleTitleClick(course)} aria-label={`Select ${course.title} for your sequence`}>
                              {course.title}
                            </button>
                          </h3>
                        </div>
                        <div className="course-card-body">
                          <span className="course-category">{course.category}</span>
                          <p>{course.description}</p>
                          {sequenceMode && (
                            <span className="sequence-hint">
                              {sequenceCourses.some((item) => item.title === course.title) ? "Added to sequence" : "Select title to add to sequence"}
                            </span>
                          )}
                          <Button size="sm" className="course-card-action" onClick={() => navigate("/em-mat")}>
                            {course.buttonText}<span><ArrowRight aria-hidden="true" /></span>
                          </Button>
                        </div>
                      </Card>
                  );
                })}
              </div>
            ) : (
              <div className="course-empty" role="status">
                <Search aria-hidden="true" />
                <h2>No courses match your search</h2>
                <p>Try another course name or subject area.</p>
              </div>
            )}
          </div>
        </section>
      </main>
      {showFooter && <Footer />}
    </div>
  );
};

export default Courses;
