import { DashboardClient } from "@/components/DashboardClient";
import { MOCK_APPLICATIONS } from "@/data/mock-applications";

export default function HomePage() {
  return <DashboardClient initialApplications={MOCK_APPLICATIONS} />;
}