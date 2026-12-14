import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowRight,
  Award,
  BookOpen,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import "./Auth.css";

const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("login");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Optional ?redirect=/path (internal paths only). Defaults to the existing /em-mat behaviour.
  const redirectParam = searchParams.get("redirect");
  const redirectTo =
    redirectParam && /^\/(?![\/\\])/.test(redirectParam) ? redirectParam : "/em-mat";

  const features = [
    { icon: BookOpen, title: "Find your course", description: "Explore study paths that fit your goals." },
    { icon: Award, title: "Plan with confidence", description: "Get personal support at each step." },
  ];

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/user/login`, {
        email,
        password,
      });

      if (response.data.success) {
        localStorage.setItem("token", response.data.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.data));
        navigate(redirectTo);
      } else {
        alert(response.data.message);
      }
    } catch (error: any) {
      alert(error.response?.data?.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/user/register`, {
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        password: formData.get("password"),
      });

      if (response.data.success) {
        localStorage.setItem("token", response.data.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.data));
        navigate(redirectTo);
      } else {
        alert(response.data.message);
      }
    } catch (error: any) {
      alert(error.response?.data?.message || "Signup failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="Welcome to Educate Me">
        <div className="auth-story-top">
          <Link to="/" className="auth-brand" aria-label="Educate Me home">
            <img src="/home-design/logo.png" alt="" />
            <span>Educate Me</span>
          </Link>
          <span className="auth-story-tag"><Sparkles aria-hidden="true" /> STUDENT PORTAL</span>
        </div>

        <div className="auth-story-content">
          <span className="auth-story-kicker"><span /> Your next chapter</span>
          <h1>Make your next move <em>with confidence.</em></h1>
          <p>Get personal guidance to find a course, choose a college and make a plan that feels right for you.</p>

          <div className="auth-story-points">
            {features.map(({ icon: Icon, title }) => (
              <span className="auth-story-point" key={title}>
                <Icon aria-hidden="true" /> {title}
              </span>
            ))}
          </div>

          <div className="auth-story-photo">
            <img src="/home-design/services-students.jpg" alt="Educate Me students sharing a guidance session" />
            <span className="auth-photo-chip"><span /> Real students. Real guidance.</span>
            <div className="auth-photo-caption">
              <span>OUR STUDENT COMMUNITY</span>
              <strong>A brighter future starts with the right support.</strong>
            </div>
            <div className="auth-photo-stat">
              <strong>50+</strong>
              <span>students placed<br />in 2026</span>
            </div>
          </div>
        </div>

        <div className="auth-story-bottom">
          <ShieldCheck aria-hidden="true" />
          <span>Personal guidance, from first question to final choice.</span>
        </div>
      </section>

      <section className="auth-panel" aria-label="Student account access">
        <Link to="/" className="auth-brand auth-mobile-brand" aria-label="Educate Me home">
          <img src="/home-design/logo.png" alt="" />
          <span>Educate Me</span>
        </Link>

        <div className="auth-card">
          <div className="auth-card-topline"><span /> STUDENT ACCOUNT</div>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="auth-tabs">
            <TabsList className="auth-tab-list" aria-label="Choose login or sign up">
              <TabsTrigger value="login" className="auth-tab-trigger">
                <LogIn aria-hidden="true" /> Login
              </TabsTrigger>
              <TabsTrigger value="signup" className="auth-tab-trigger">
                <UserPlus aria-hidden="true" /> Sign Up
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="auth-form-panel">
              <div className="auth-form-heading">
                <h2>Welcome back.</h2>
                <p>Sign in to continue your learning journey.</p>
              </div>

              <form onSubmit={handleLogin} className="auth-form">
                <div className="auth-field">
                  <Label htmlFor="login-email" className="auth-field-label">Email address</Label>
                  <div className="auth-input-wrap">
                    <Mail aria-hidden="true" />
                    <Input
                      id="login-email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="auth-input"
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <Label htmlFor="login-password" className="auth-field-label">Password</Label>
                  <div className="auth-input-wrap">
                    <Lock aria-hidden="true" />
                    <Input
                      id="login-password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="auth-input"
                      required
                    />
                  </div>
                </div>

                <label className="auth-remember">
                  <input type="checkbox" name="remember" />
                  <span>Remember me</span>
                </label>

                <Button type="submit" className="auth-submit" disabled={isLoading}>
                  {isLoading ? "Signing in…" : <>Sign in <ArrowRight aria-hidden="true" /></>}
                </Button>
              </form>

              <p className="auth-switch-copy">
                New to Educate Me? <button type="button" onClick={() => setActiveTab("signup")}>Create an account</button>
              </p>
            </TabsContent>

            <TabsContent value="signup" className="auth-form-panel">
              <div className="auth-form-heading auth-form-heading-signup">
                <h2>Start your journey.</h2>
                <p>Create an account to bring your education plans together.</p>
              </div>

              <form onSubmit={handleSignup} className="auth-form auth-signup-form">
                <div className="auth-field">
                  <Label htmlFor="signup-name" className="auth-field-label">Full name</Label>
                  <div className="auth-input-wrap">
                    <User aria-hidden="true" />
                    <Input
                      id="signup-name"
                      name="name"
                      type="text"
                      placeholder="Your full name"
                      autoComplete="name"
                      className="auth-input"
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <Label htmlFor="signup-email" className="auth-field-label">Email address</Label>
                  <div className="auth-input-wrap">
                    <Mail aria-hidden="true" />
                    <Input
                      id="signup-email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="auth-input"
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <Label htmlFor="signup-phone" className="auth-field-label">Phone number</Label>
                  <div className="auth-input-wrap">
                    <Phone aria-hidden="true" />
                    <Input
                      id="signup-phone"
                      name="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      autoComplete="tel"
                      className="auth-input"
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <Label htmlFor="signup-password" className="auth-field-label">Password</Label>
                  <div className="auth-input-wrap">
                    <Lock aria-hidden="true" />
                    <Input
                      id="signup-password"
                      name="password"
                      type="password"
                      placeholder="Create a password"
                      autoComplete="new-password"
                      className="auth-input"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="auth-submit" disabled={isLoading}>
                  {isLoading ? "Creating your account…" : <>Create account <ArrowRight aria-hidden="true" /></>}
                </Button>
              </form>

              <p className="auth-switch-copy">
                Already have an account? <button type="button" onClick={() => setActiveTab("login")}>Sign in</button>
              </p>
            </TabsContent>
          </Tabs>
        </div>

        <Link to="/" className="auth-back-link">Back to Educate Me <ArrowRight aria-hidden="true" /></Link>
      </section>
    </main>
  );
};

export default Auth;
