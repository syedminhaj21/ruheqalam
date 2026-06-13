import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const enquiryT = await getTranslations("enquiry");

  return (
    <section className="mx-auto max-w-lg p-6 lg:p-12">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-brand-bronze brand-serif">{t("title")}</h1>
        <p className="mt-1 text-brand-taupe">{t("subtitle")}</p>
      </header>
      <EnquiryForm />
      <p className="sr-only">{enquiryT("title")}</p>
    </section>
  );
}
