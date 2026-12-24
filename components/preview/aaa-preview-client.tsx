'use client'

import { AuthorityTemplate } from './templates/authority-template'
import { BookingTemplate } from './templates/booking-template'
import { CheckoutTemplate } from './templates/checkout-template'
import { EcomTemplate } from './templates/ecom-template'
import { EnquiryQuoteTemplate } from './templates/enquiry-quote-template'
import { LeadCaptureTemplate } from './templates/lead-capture-template'
import type { AaaPreviewData } from './templates/shared'

export type { AaaPreviewData }

export function AaaPreviewClient({ data }: { data: AaaPreviewData }) {
  switch (data.websiteType) {
    case 'authority':
      return <AuthorityTemplate data={data} />
    case 'lead_capture':
      return <LeadCaptureTemplate data={data} />
    case 'booking':
      return <BookingTemplate data={data} />
    case 'ecom':
      return <EcomTemplate data={data} />
    case 'checkout':
      return <CheckoutTemplate data={data} />
    case 'enquiry_quote':
    default:
      return <EnquiryQuoteTemplate data={data} />
  }
}
