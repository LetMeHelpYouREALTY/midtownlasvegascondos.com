import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { MidtownContentPage } from '@/app/components/midtown-content-page'
import { EventSchema } from '@/app/components/event-schema'
import { getAllEventSlugs, getEventBySlug } from '@/lib/midtown-content/events-data'
import { SITE_URL } from '@/lib/midtown-content/constants'
import { EVENT_ORGANIZER_DEFAULT } from '@/lib/site-persona'

type EventPageProps = {
  params: Promise<{ slug: string }>
}

const eventDateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'America/Los_Angeles',
})

export const revalidate = 86400

export async function generateStaticParams() {
  return getAllEventSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { slug } = await params
  const event = getEventBySlug(slug)
  if (!event) return { title: 'Event Not Found' }

  return {
    title: event.title,
    description: event.description,
    keywords: event.keywords,
    authors: [{ name: 'Dr. Jan Duffy' }],
    alternates: { canonical: `${SITE_URL}/events/${slug}` },
    openGraph: {
      title: event.title,
      description: event.description,
      url: `${SITE_URL}/events/${slug}`,
      type: 'website',
    },
  }
}

export default async function EventDetailPage({ params }: EventPageProps) {
  const { slug } = await params
  const event = getEventBySlug(slug)
  if (!event) notFound()

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Events', url: '/events' },
    { name: event.title.split('|')[0].trim(), url: `/events/${slug}` },
  ]

  const eventDate = eventDateFormat.format(new Date(event.startDate))
  const hasEnded = new Date(event.endDate).getTime() < Date.now()
  // Past events keep their page but drop Event JSON-LD: Google shows no rich result for
  // time-sensitive content that is no longer relevant (sd-policies; event doc 2026-09-08).

  return (
    <MidtownContentPage
      h1={event.title.split('|')[0].trim()}
      heroSubtitle={`${eventDate} • ${event.startTime} – ${event.endTime} • ${event.location.name}`}
      breadcrumbs={breadcrumbs}
      image="firstFridayNight"
      sections={[
        {
          heading: 'Event Details',
          paragraphs: [
            ...(hasEnded
              ? [
                  'This event has already taken place. Check the organizer or the official Midtown calendar for the next date.',
                ]
              : []),
            `Categories: ${event.categories.join(' • ')}`,
            `Date: ${eventDate}, ${event.startTime} – ${event.endTime}`,
            `Location: ${event.location.streetAddress ? `${event.location.streetAddress}, ` : ''}${event.location.addressLocality}, ${event.location.addressRegion} ${event.location.postalCode ?? ''}`.trim(),
          ],
        },
        ...event.sections,
      ]}
      faqs={event.faqs}
      relatedLinks={event.relatedLinks}
      listingsTitle={`Homes Near ${event.title.split('|')[0].trim()}`}
      listingsDescription="Explore Midtown and Arts District condos within walking distance of this event. Updated daily."
      personaBannerVariant="event"
      showAuthor
      schema={
        hasEnded ? undefined : (
        <EventSchema
          name={event.title.split('|')[0].trim()}
          description={event.description}
          startDate={event.startDate}
          endDate={event.endDate}
          location={{
            name: event.location.name,
            address: {
              streetAddress: event.location.streetAddress,
              addressLocality: event.location.addressLocality,
              addressRegion: event.location.addressRegion,
              postalCode: event.location.postalCode,
              addressCountry: 'US',
            },
          }}
          organizer={{
            name: event.organizerName ?? EVENT_ORGANIZER_DEFAULT,
            url: event.organizerUrl,
          }}
          url={`${SITE_URL}/events/${slug}`}
        />
        )
      }
    />
  )
}
