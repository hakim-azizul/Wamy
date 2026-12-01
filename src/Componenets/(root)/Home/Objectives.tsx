const objectives = [
  {
    title: "توفير بيئة آمنة ومستقرة",
    description:
      "تهيئة بيئة سكنية آمنة من جميع الجوانب تساعد الطالب على التركيز في دراسته والتفرغ لتحصيله العلمي.",
  },
  {
    title: "دعم التحصيل الدراسي",
    description:
      "توفير ظروف معيشية منظمة تتيح للطالب الوقت والهدوء اللازمين للدراسة، والمساهمة في رفع كفاءة الأداء الدراسي.",
  },
  {
    title: "تعزيز القيم والسلوكيات الإيجابية",
    description:
      "غرس قيم الانضباط، التعاون، احترام الآخرين، وتحمل المسؤولية من خلال التعايش المشترك والانضباط بقواعد السكن.",
  },
  {
    title: "بناء الشخصية المتكاملة للطلاب",
    description:
      "تهيئة بيئة تربوية تساهم في بناء شخصية الطالب المتزنة، المستقلة، والمؤهلة لتحمل أدوار مجتمعية مستقبلية.",
  },
];

export default function ObjectivesSection() {
  return (
    <section id="objectives" dir="rtl" className="bg-[#FAF7F2] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-start text-right">
          <span className="mb-3 inline-block rounded-full bg-[#1E4831] px-3.5 py-1 text-xs font-bold text-[#F9F5EC] sm:text-sm">
            أهدافنا
          </span>

          <h2 className="text-3xl font-extrabold leading-[1.3] text-[#1E4831] sm:text-4xl lg:text-[42px]">
            أهداف السكن الندوة الجامعي بمصر
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2">
          {objectives.map((objective, index) => (
            <article
              key={objective.title}
              className="group flex flex-row items-start gap-5 rounded-2xl border border-[#D5C9AE]/70 border-r-4 border-r-[#1E4831] bg-[#F9F5EC]/70 p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1E4831]/30 hover:border-r-[#132F20] hover:bg-white hover:shadow-md sm:gap-6 sm:p-9"
            >
              <span
                aria-hidden="true"
                style={{ fontFamily: "var(--font-cairo), sans-serif" }}
                className="shrink-0 text-4xl font-extrabold leading-none text-[#DCE6E0] transition-colors duration-300 group-hover:text-[#B9A988] sm:text-5xl"
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0">
                <h3 className="mb-3 text-lg font-extrabold text-[#1E4831] sm:text-xl">
                  {objective.title}
                </h3>
                <p className="text-sm leading-[1.9] text-[#3E5E4D]">
                  {objective.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
