import { DevicesProvider } from "@/contexts/DevicesContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return <DevicesProvider>{children}</DevicesProvider>;
}
