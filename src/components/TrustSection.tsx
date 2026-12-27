export function TrustSection() {
  const steps = [
    {
      num: '01.',
      title: 'اختر الحساب وراجع المواصفات',
      body: 'تأكد من سنة إنشاء الحساب وحالة الإيميل الأصلي والشارات الموضحة في صفحة التفاصيل قبل إرسال الطلب.',
    },
    {
      num: '02.',
      title: 'أرسل طلب شراء بدون بيانات سرية',
      body: 'أضف يوزر ديسكورد للتواصل وملاحظتك فقط. لا تشارك أي كلمة مرور أو رمز تحقق أو توكن في الموقع.',
    },
    {
      num: '03.',
      title: 'التنسيق وتأكيد إتمام التسليم',
      body: 'بعد قبول البائع للطلب تتحول حالته إلى مقبول، وبعد نقل الملكية يؤكد الطرفان إتمام الصفقة لإغلاق الطلب نهائياً.',
    },
  ];

  return (
    <section id="trust-section" className="border-t border-[#DCE5F0] bg-white">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
        <div className="max-w-xl mb-12">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-[#0A1F38] mb-3">
            خطوات واضحة لتعامل آمن على BA7R
          </h2>
          <p className="text-sm md:text-base text-[#4E647E] leading-relaxed">
            صممنا تجربة البيع والشراء لتكون مباشرة وشفافة بدون تعقيد أو خطوات خفية.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-t border-[#DCE5F0] pt-10">
          {steps.map((step) => (
            <div key={step.num}>
              <p className="font-mono text-sm font-semibold text-[#0A66C2] mb-3 tabular-nums">
                {step.num}
              </p>
              <h3 className="font-display text-lg font-bold text-[#0A1F38] mb-2.5">
                {step.title}
              </h3>
              <p className="text-sm text-[#4E647E] leading-[1.75]">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
