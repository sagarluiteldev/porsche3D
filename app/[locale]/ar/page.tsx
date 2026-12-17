import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MobileArPage } from "@/components/MobileArPage";
import { dictionaries, isLocale, locales } from "@/content/site";

type ArPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: ArPageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return {};
  }

  const copy = dictionaries[locale];

  return {
    title: `${copy.garage.qrHeader} · ${copy.metaTitle}`,
    description: copy.metaDescription,
  };
}

export default async function LocaleArPage({ params }: ArPageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return <MobileArPage locale={locale} />;
}
