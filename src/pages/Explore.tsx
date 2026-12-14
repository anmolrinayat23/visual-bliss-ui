import { useMemo, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  BookMarked,
  BookOpen,
  Brain,
  GraduationCap,
  Lightbulb,
  MessageSquare,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnnouncementPopup from "@/components/AnnouncementPopup";
import "./Explore.css";

type BookCategory = {
  id: string;
  title: string;
  icon: LucideIcon;
  color: string;
  books: { title: string; author: string; note?: string }[];
};

const bookCategories: BookCategory[] = [
  {
    id: "personal-growth",
    title: "Personal growth",
    icon: Brain,
    color: "#f26b1d",
    books: [
      { title: "Atomic Habits", author: "James Clear" },
      { title: "The 7 Habits of Highly Effective People", author: "Stephen R. Covey" },
      { title: "Mindset: The New Psychology of Success", author: "Carol S. Dweck" },
    ],
  },
  {
    id: "communication",
    title: "Communication & soft skills",
    icon: MessageSquare,
    color: "#6257c8",
    books: [
      { title: "How to Win Friends and Influence People", author: "Dale Carnegie" },
      { title: "The Art of Public Speaking", author: "Dale Carnegie" },
      { title: "Talk Like TED", author: "Carmine Gallo" },
    ],
  },
  {
    id: "business",
    title: "Business & management",
    icon: TrendingUp,
    color: "#167d73",
    books: [
      { title: "Rich Dad Poor Dad", author: "Robert Kiyosaki" },
      { title: "The Lean Startup", author: "Eric Ries" },
      { title: "Zero to One", author: "Peter Thiel" },
    ],
  },
  {
    id: "leadership",
    title: "Leadership & inspiration",
    icon: Users,
    color: "#b84c69",
    books: [
      { title: "Wings of Fire", author: "Dr. A.P.J. Abdul Kalam" },
      { title: "Leaders Eat Last", author: "Simon Sinek" },
      { title: "The Diary of a Young Girl", author: "Anne Frank" },
    ],
  },
  {
    id: "critical-thinking",
    title: "Ideas & critical thinking",
    icon: Lightbulb,
    color: "#b07811",
    books: [
      { title: "Sapiens: A Brief History of Humankind", author: "Yuval Noah Harari" },
      { title: "Thinking, Fast and Slow", author: "Daniel Kahneman" },
      { title: "The Tipping Point", author: "Malcolm Gladwell" },
    ],
  },
  {
    id: "literature",
    title: "Literature & classics",
    icon: BookMarked,
    color: "#386d9f",
    books: [
      { title: "To Kill a Mockingbird", author: "Harper Lee" },
      { title: "1984", author: "George Orwell" },
      { title: "The Alchemist", author: "Paulo Coelho" },
    ],
  },
  {
    id: "course-relevant",
    title: "Course-related reading",
    icon: GraduationCap,
    color: "#ad5a30",
    books: [
      { title: "The Art of Computer Programming", author: "Donald Knuth", note: "Computing" },
      { title: "Anatomy & Physiology Made Easy", author: "Elaine N. Marieb", note: "Biology" },
      { title: "The Elements of Style", author: "William Strunk Jr. & E.B. White", note: "Arts & writing" },
      { title: "The Fountainhead", author: "Ayn Rand", note: "Architecture & design" },
    ],
  },
];

const totalBooks = bookCategories.reduce((total, category) => total + category.books.length, 0);

type ExploreProps = {
  showFooter?: boolean;
};

const Explore = ({ showFooter = true }: ExploreProps) => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const visibleCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return bookCategories
      .filter((category) => activeCategory === "all" || category.id === activeCategory)
      .map((category) => ({
        ...category,
        books: category.books.filter((book) =>
          !query || `${book.title} ${book.author} ${book.note ?? ""}`.toLowerCase().includes(query),
        ),
      }))
      .filter((category) => category.books.length > 0);
  }, [activeCategory, searchQuery]);

  return (
    <div className="explore-page">
      <AnnouncementPopup />
      <Header />

      <main>
        <section className="explore-hero" aria-labelledby="explore-title">
          <div className="explore-shell explore-hero-grid">
            <div className="explore-hero-copy">
              <span className="explore-eyebrow"><Sparkles aria-hidden="true" /> Ideas for your next chapter</span>
              <h1 id="explore-title">Find a little inspiration for <span>what comes next.</span></h1>
              <p>Thoughtful reads to build confidence, discover fresh ideas and see your options from a new angle.</p>
              <div className="explore-hero-actions">
                <a className="explore-button explore-button-primary" href="#reading-list">
                  Browse the reading list <ArrowDown aria-hidden="true" />
                </a>
                <Link className="explore-text-link" to="/session">
                  Talk to a counsellor <ArrowRight aria-hidden="true" />
                </Link>
              </div>
              <div className="explore-hero-note">
                <BookOpen aria-hidden="true" />
                <span><strong>{totalBooks} selected reads</strong> across {bookCategories.length} themes</span>
              </div>
            </div>

            <div className="explore-hero-visual">
              <img
                src="/home-design/hero-full.jpg"
                alt="Students sharing ideas during a guidance session"
                fetchPriority="high"
              />
              <div className="explore-photo-shade" />
              <div className="explore-photo-label">
                <span>Curiosity opens doors</span>
                <strong>One good idea can change your perspective.</strong>
              </div>
              <div className="explore-floating-card">
                <span className="explore-floating-icon"><BookMarked aria-hidden="true" /></span>
                <span><small>A place to start</small><strong>Pick a theme. Find a new favourite.</strong></span>
              </div>
            </div>
          </div>
        </section>

        <section className="explore-library" id="reading-list" aria-labelledby="reading-list-title">
          <div className="explore-shell">
            <div className="explore-library-heading">
              <div>
                <span className="explore-section-kicker">A reading list for curious minds</span>
                <h2 id="reading-list-title">Explore by interest.</h2>
                <p>Choose a theme or search the titles to find something that speaks to you.</p>
              </div>
              <label className="explore-search">
                <Search aria-hidden="true" />
                <span className="sr-only">Search books and authors</span>
                <input
                  type="search"
                  placeholder="Search books or authors"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </label>
            </div>

            <div className="explore-filters" aria-label="Filter reading themes">
              <button
                className={activeCategory === "all" ? "is-active" : ""}
                type="button"
                aria-pressed={activeCategory === "all"}
                onClick={() => setActiveCategory("all")}
              >
                All themes <span>{bookCategories.length}</span>
              </button>
              {bookCategories.map((category) => (
                <button
                  className={activeCategory === category.id ? "is-active" : ""}
                  key={category.id}
                  type="button"
                  aria-pressed={activeCategory === category.id}
                  onClick={() => setActiveCategory(category.id)}
                >
                  {category.title}
                </button>
              ))}
            </div>

            {visibleCategories.length > 0 ? (
              <div className="explore-book-grid" aria-live="polite">
                {visibleCategories.map((category) => {
                  const Icon = category.icon;

                  return (
                    <article
                      className="explore-theme-card"
                      key={category.id}
                      style={{ "--theme-color": category.color } as CSSProperties}
                    >
                      <div className="explore-card-heading">
                        <span className="explore-theme-icon"><Icon aria-hidden="true" /></span>
                        <span className="explore-theme-count">{category.books.length} {category.books.length === 1 ? "book" : "books"}</span>
                      </div>
                      <h3>{category.title}</h3>
                      <ul>
                        {category.books.map((book, index) => (
                          <li key={book.title}>
                            <span className="explore-book-number">{String(index + 1).padStart(2, "0")}</span>
                            <span className="explore-book-info">
                              <strong>{book.title}</strong>
                              <span>{book.author}{book.note ? ` · ${book.note}` : ""}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="explore-empty" role="status">
                <Search aria-hidden="true" />
                <strong>No books found</strong>
                <span>Try a different title, author or theme.</span>
                <button type="button" onClick={() => { setSearchQuery(""); setActiveCategory("all"); }}>
                  Clear search
                </button>
              </div>
            )}

            <div className="explore-bottom-cta">
              <div className="explore-cta-icon"><BookOpen aria-hidden="true" /></div>
              <div>
                <span>Still deciding what to explore?</span>
                <h2>Let’s talk through your next step.</h2>
                <p>Our counsellors can help you connect your interests with a course and college plan.</p>
              </div>
              <Link to="/session" className="explore-button explore-button-light">
                Book free counselling <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {showFooter && <Footer />}
    </div>
  );
};

export default Explore;
