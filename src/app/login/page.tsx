import { LoginForm } from "./login-form";
import styles from "./login.module.css";

type LoginPageProps = { searchParams: Promise<{ error?: string }> };

const callbackErrors: Record<string, string> = {
  missing_code: "The sign-in confirmation was incomplete. Please try again.",
  auth_callback: "The sign-in confirmation could not be verified. Please try again.",
  missing_identity: "Your authentication provider did not supply an email address.",
  configuration: "Authentication is not configured on this environment yet.",
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;

  return (
    <main className={styles.page}>
      <section className={styles.panel} aria-labelledby="login-title">
        <p className={styles.brand}>RoomSync</p>
        <h1 id="login-title">Welcome to your space.</h1>
        <p className={styles.intro}>Sign in securely to manage your RoomSync account.</p>
        <LoginForm initialError={error ? callbackErrors[error] ?? "Sign-in could not be completed." : undefined} />
      </section>
    </main>
  );
}
