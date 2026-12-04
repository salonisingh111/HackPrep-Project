"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ_ITEMS = [
  {
    id: "q1",
    question: "What is HackPrep?",
    answer:
      "HackPrep is a hackathon preparation and project development platform connecting five separate modules: Dashboard, Project Builder, Team Hub, Resource Hub, and Project Workspace.",
  },
  {
    id: "q2",
    question: "Who can use HackPrep?",
    answer:
      "Students, solo builders, and hackathon teams who want an organized workflow from initial idea generation through submission preparation.",
  },
  {
    id: "q3",
    question: "Is HackPrep suitable for beginners?",
    answer:
      "Yes. It helps beginners move step by step from choosing a realistic problem to understanding required technologies, forming a balanced team, and breaking work into tasks.",
  },
  {
    id: "q4",
    question: "Can I use my own project idea?",
    answer:
      "Yes. Project Builder is designed to let authenticated users submit their own project concepts for structured technical planning and feasibility evaluation.",
  },
  {
    id: "q5",
    question: "Can I find teammates?",
    answer:
      "Yes. Inside the Team Hub module, authenticated users will be able to discover teammates with complementary skills, create teams, and collaborate.",
  },
  {
    id: "q6",
    question: "What can I find in Resource Hub?",
    answer:
      "Resource Hub organizes developer tools, APIs, datasets, learning materials, and verified historical hackathon-winning projects in a dedicated module.",
  },
  {
    id: "q7",
    question: "Does HackPrep help with project submission?",
    answer:
      "Yes. Project Workspace focuses on organizing tasks, tracking milestones, maintaining documentation, and preparing final hackathon submissions.",
  },
] as const;

export function FaqSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)]">
        <div className="mb-10 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">FAQ</p>
          <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="text-base text-[#A5B0AA]">
            Key details on HackPrep modules, beginner readiness, and account access.
          </p>
        </div>

        <Accordion type="single" collapsible defaultValue="q1" className="max-w-3xl space-y-3">
          {FAQ_ITEMS.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
