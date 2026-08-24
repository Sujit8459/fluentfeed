import { useNavigate } from "react-router-dom";
import { Users2, MessagesSquare, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/primitives";
import { useCurrentUserId } from "../hooks/useCurrentUserId";

const BENEFITS = [
  {
    icon: Users2,
    title: "Find Compatible Partners",
    description: "Matched by your goal, level, schedule, and country — not left to chance.",
  },
  {
    icon: MessagesSquare,
    title: "Practice With Real People",
    description: "Skip the app drills. Talk through real topics with someone learning alongside you.",
  },
  {
    icon: ShieldCheck,
    title: "Build Confidence Together",
    description: "Short, structured sessions built around a daily mission — low pressure, real progress.",
  },
];

export function Landing() {
  const navigate = useNavigate();
  const { userId } = useCurrentUserId();

  const goFindPartner = () => navigate(userId ? "/partners" : "/profile");

  return (
    <div>
      <section className="mx-auto max-w-5xl px-5 pb-16 pt-20 text-center sm:pt-28">
        <span className="inline-flex items-center rounded-pill border border-border bg-white px-3 py-1 text-xs font-semibold text-muted">
          For English learners, by design
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl font-heading text-4xl font-bold leading-tight text-text sm:text-5xl">
          Practice English. Find Your People.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-muted sm:text-lg">
          Find practice partners who match your goals, English level, and schedule.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button size="lg" variant="cta" onClick={goFindPartner}>
            Find My Practice Partner <ArrowRight className="h-4 w-4" />
          </Button>
          <Button size="lg" variant="secondary" onClick={() => navigate("/profile")}>
            Create Profile
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 pb-24">
        <div className="grid gap-5 sm:grid-cols-3">
          {BENEFITS.map((b) => (
            <Card key={b.title} className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary/10">
                <b.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="mt-4 font-heading text-base font-semibold text-text">{b.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{b.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
