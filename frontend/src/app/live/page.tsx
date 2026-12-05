import Link from "next/link";
import { ProfessorWorkspace } from "@/components/professor-workspace";

export const metadata = { title: "Athenix Live — voice professor on a shared whiteboard" };

export default function LivePage() {
  return (
    <>
      <Link href="/" className="ax-back">← Athenix</Link>
      <ProfessorWorkspace />
    </>
  );
}
