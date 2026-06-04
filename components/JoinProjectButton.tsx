import { Users } from "lucide-react";
import { joinProject } from "@/lib/actions";

export function JoinProjectButton({ projectId }: { projectId: string }) {
  const action = joinProject.bind(null, projectId);

  return (
    <form action={action}>
      <button className="inline-flex items-center justify-center gap-2 rounded-md bg-mint px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-mint/90">
        <Users className="h-4 w-4" aria-hidden />
        Join Project
      </button>
    </form>
  );
}
