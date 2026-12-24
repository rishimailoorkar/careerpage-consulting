import { Plus } from "lucide-react";

const questions = [
  ["How do I find a job through Careerpage?", "Open Find Jobs to browse available roles. Choose a listing to review the responsibilities and requirements, then use the application option on that page."],
  ["Which industries do you recruit for?", "We cover banking and fintech, engineering and manufacturing, research and data analytics, technology and consulting, hospitality and food services, and retail and consumer goods."],
  ["How does the AI resume builder help me write?", "It suggests keywords and phrases for your role and skills. You can edit the suggestions to reflect your own experience and use the built-in tips to check for errors."],
  ["Can I preview my resume before I finish?", "Yes. The preview updates as you edit, so you can compare designs and see how your experience and skills fit on the page."],
  ["How can my hiring team use RecruitIntell?", "Your team can create job requisitions, publish openings, track applications, schedule interviews and coordinate onboarding, including when team members work remotely."]
];

export default function Questions() {
  return (
    <section aria-labelledby="faq-heading" className="mt-24 grid gap-8 text-left md:mt-32 md:grid-cols-[2fr_3fr] md:gap-14">
      <h2 id="faq-heading" className="text-4xl font-medium tracking-tight md:text-5xl lg:text-6xl">
        Frequently asked<br /><span className="job-gradient">questions</span>
      </h2>
      <div className="border-t border-gray-200">
        {questions.map(([question, answer]) => (
          <details key={question} name="careerpage-faq" className="group border-b border-gray-200">
            <summary className="flex cursor-pointer items-center justify-between gap-5 py-5 text-lg font-medium tracking-tight hover:text-blue-700 group-open:text-blue-700 [&::-webkit-details-marker]:hidden">
              {question}
              <Plus aria-hidden="true" className="shrink-0 motion-safe:transition-transform group-open:rotate-45" size={22} />
            </summary>
            <p className="pb-6 pr-6 leading-relaxed text-gray-600">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
