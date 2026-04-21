import { getIsikud, getMuutused } from "@/lib/data";
import IsikudClient from "@/components/IsikudClient";

export default async function IsikudPage() {
  const [isikud, muutused] = await Promise.all([getIsikud(), getMuutused()]);

  return <IsikudClient isikud={isikud} muutused={muutused} />;
}
