import DocumentShell from "@/components/DocumentShell";
import SessionPostHog from "@/components/analytics/SessionPostHog";
import { DEFAULT_LOCALE } from "@/i18n/config";

export default function WelcomeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <DocumentShell lang={DEFAULT_LOCALE}>
      <SessionPostHog />
      {children}
    </DocumentShell>
  );
}
