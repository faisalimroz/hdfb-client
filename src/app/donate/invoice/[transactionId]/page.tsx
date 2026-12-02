import { redirect } from 'next/navigation';

export default function DonateInvoiceRedirectPage({
  params,
}: {
  params: { transactionId: string };
}) {
  redirect(`/en/donate/invoice/${encodeURIComponent(params.transactionId)}`);
}
