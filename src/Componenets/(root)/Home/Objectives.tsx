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
    <section id="objectives" dir="rtl" className="bg-[#F4EFE2] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-start text-right">
          <span className="mb-2 inline-block rounded-full bg-[#DCE6E0] px-3.5 py-1 text-xs font-bold text-[#1E4831] sm:text-sm">
            أهدافنا
          </span>

          <h2 className="text-3xl font-extrabold leading-[1.3] text-[#1E4831] sm:text-4xl lg:text-[42px]">
            أهداف السكن الندوة الجامعي بمصر
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {objectives.map((objective, index) => (
            <div
              key={objective.title}
              className="group flex flex-col items-end rounded-3xl border border-[#D5C9AE] bg-[#FAF7F2] p-7 text-right shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#1E4831]/40 hover:bg-white hover:shadow-md"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#1E4831]/15 bg-[#DCE6E0] text-lg font-extrabold text-[#1E4831] transition-colors duration-300 group-hover:bg-[#1E4831] group-hover:text-[#FAF7F2]">
                {index + 1}
              </div>

              <h3 className="mb-2.5 text-lg font-extrabold text-[#1E4831] sm:text-xl">
                {objective.title}
              </h3>

              <p className="text-sm leading-relaxed text-[#3E5E4D]">
                {objective.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
