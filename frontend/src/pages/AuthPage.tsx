import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  BrainCircuit,
  Check,
  FileText,
  Image,
  Link,
  MessageSquareText,
  Orbit,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";

type AuthMode = "login" | "signup";

type AuthPageProps = {
  mode: AuthMode;
  onNavigate: (path: "/login" | "/signup" | "/") => void;
};

type FieldErrors = Partial<Record<"name" | "email" | "password" | "confirmPassword", string>>;

export default function AuthPage({ mode, onNavigate }: AuthPageProps) {
  const { signIn, signUp, authError } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSignup = mode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");

    const errors: FieldErrors = {};
    if (isSignup && !name.trim()) errors.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Enter a valid email address.";
    if (password.length < 6) errors.password = "Use at least 6 characters.";
    if (isSignup && password !== confirmPassword) errors.confirmPassword = "Passwords don't match.";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = isSignup
        ? await signUp(name, email, password)
        : await signIn(email, password);
      if (!result.ok) {
        setFormError(result.message || "Authentication failed. Please try again.");
        return;
      }
      onNavigate("/");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <div className="auth-wordmark">
            <span className="auth-wordmark-icon"><BrainCircuit size={19} /></span>
            <span>Multimodal <strong>RAG</strong></span>
          </div>

          <div className="auth-intro">
            <p className="auth-eyebrow">{isSignup ? "START YOUR WORKSPACE" : "YOUR KNOWLEDGE WORKSPACE"}</p>
            <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
            <p>{isSignup ? "Create an account to explore your multimodal workspace." : "Sign in to continue to your multimodal workspace."}</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isSignup && (
              <div className="auth-field">
                <label htmlFor="auth-name">Full name</label>
                <input
                  id="auth-name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setFieldErrors((current) => ({ ...current, name: undefined }));
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "auth-name-error" : undefined}
                  placeholder="Your name"
                />
                {fieldErrors.name && <span className="field-error" id="auth-name-error">{fieldErrors.name}</span>}
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Email address</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setFieldErrors((current) => ({ ...current, email: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "auth-email-error" : undefined}
                placeholder="name@example.com"
              />
              {fieldErrors.email && <span className="field-error" id="auth-email-error">{fieldErrors.email}</span>}
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setFieldErrors((current) => ({ ...current, password: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "auth-password-error" : undefined}
                placeholder={isSignup ? "At least 6 characters" : "Enter your password"}
              />
              {fieldErrors.password && <span className="field-error" id="auth-password-error">{fieldErrors.password}</span>}
            </div>

            {isSignup && (
              <div className="auth-field">
                <label htmlFor="auth-confirm-password">Confirm password</label>
                <input
                  id="auth-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setFieldErrors((current) => ({ ...current, confirmPassword: undefined }));
                  }}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  aria-describedby={fieldErrors.confirmPassword ? "auth-confirm-password-error" : undefined}
                  placeholder="Re-enter your password"
                />
                {fieldErrors.confirmPassword && <span className="field-error" id="auth-confirm-password-error">{fieldErrors.confirmPassword}</span>}
              </div>
            )}

            {(formError || authError) && (
              <div className="auth-form-error" role="alert">{formError || authError}</div>
            )}

            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Please wait..." : isSignup ? "Create account" : "Log in"}
              {!isSubmitting && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="auth-switch">
            {isSignup ? "Already have an account?" : "New to Multimodal RAG?"}
            <button
              type="button"
              onClick={() => onNavigate(isSignup ? "/login" : "/signup")}
            >
              {isSignup ? "Log in" : "Create an account"}
            </button>
          </p>
          <p className="auth-demo-note">Your account is managed by this workspace's authentication service.</p>
        </div>
      </section>

      <aside className="auth-brand-panel">
        <div className="auth-brand-grid" aria-hidden="true" />
        <div className="auth-brand-content">
          <span className="brand-panel-label"><Sparkles size={14} /> A clearer way to find what matters</span>
          <h2>Bring every source into focus.</h2>
          <p className="brand-panel-copy">
            Unify text, URLs, PDFs, and images with Gemini Embedding 2 and Google ADK.
            Ask better questions and follow every answer back to its source.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature">
              <span className="feature-icon"><FileText size={17} /></span>
              <span><strong>One shared vector space</strong><small>Search across every supported format.</small></span>
              <Check size={15} />
            </div>
            <div className="auth-feature">
              <span className="feature-icon"><MessageSquareText size={17} /></span>
              <span><strong>Grounded answers</strong><small>Google ADK connects responses to evidence.</small></span>
              <Check size={15} />
            </div>
            <div className="auth-feature">
              <span className="feature-icon"><Orbit size={17} /></span>
              <span><strong>A view of your knowledge</strong><small>Explore sources in a 3D embedding map.</small></span>
              <Check size={15} />
            </div>
          </div>

          <div className="auth-preview" aria-label="Embedding workspace preview">
            <div className="preview-topbar">
              <div className="preview-dots"><i /><i /><i /></div>
              <span>KNOWLEDGE SPACE</span>
              <span className="preview-live"><i /> LIVE</span>
            </div>
            <div className="preview-map">
              <div className="preview-grid-lines" />
              <span className="preview-source source-one"><FileText size={13} /></span>
              <span className="preview-source source-two"><Link size={13} /></span>
              <span className="preview-source source-three"><Image size={13} /></span>
              <span className="preview-vector vector-one" />
              <span className="preview-vector vector-two" />
              <span className="preview-vector vector-three" />
              <div className="preview-center">
                <BrainCircuit size={19} />
                <span>Gemini Embedding 2</span>
                <strong>768D</strong>
              </div>
            </div>
            <div className="preview-footer">
              <span><i className="preview-dot" /> Sources <strong>04</strong></span>
              <span><i className="preview-dot answer-dot" /> Citations <strong>06</strong></span>
            </div>
          </div>
        </div>
        <div className="auth-brand-footer">MULTIMODAL RAG <span>·</span> GROUNDED BY DESIGN</div>
      </aside>
    </main>
  );
}
