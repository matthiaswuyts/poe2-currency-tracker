import { Card, CardContent } from "@/components/ui/card";

export function Notice({ children, alert }: { children: React.ReactNode; alert?: boolean }) {
  return (
    <Card role={alert ? "alert" : undefined}>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
