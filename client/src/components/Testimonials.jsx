import React from 'react'
import { testimonialsData } from '../assets/assets'
import {
  CardTransformed,
  CardsContainer,
  ContainerScroll,
  ReviewStars,
} from '@/components/ui/animated-cards-stack'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const Testimonials = () => {
  const cards = testimonialsData

  return (
    <section className='bg-accent px-4 lg:px-8 py-12'>
      <div className='mb-4'>
        <h3 className='text-center text-2xl md:text-3xl lg:text-4xl font-semibold bg-gradient-to-r from-gray-900 to-gray-400 bg-clip-text text-transparent'>
          Customer Testimonials
        </h3>
        <p className='mx-auto mt-2 max-w-lg text-center text-sm text-muted-foreground'>
          See what our users say about bg.removal — fast, accurate, and easy to use.
        </p>
      </div>

      <ContainerScroll className='max-w-5xl mx-auto h-[400vh]'>
        <div className='sticky left-0 top-0 h-svh w-full flex items-center justify-center py-12'>
          <CardsContainer className='mx-auto size-full h-[450px] w-[350px]'>
            {cards.map((testimonial, index) => (
              <CardTransformed
                arrayLength={cards.length}
                key={testimonial.id}
                variant='light'
                index={index + 2}
                role='article'
                aria-labelledby={`card-${testimonial.id}-title`}
                aria-describedby={`card-${testimonial.id}-content`}
              >
                <div className='flex flex-col items-center space-y-4 text-center'>
                  <ReviewStars
                    className='text-teal-500'
                    rating={testimonial.rating}
                  />
                  <div
                    id={`card-${testimonial.id}-content`}
                    className='mx-auto w-4/5 text-sm md:text-base text-foreground'
                  >
                    <blockquote cite='#'>{testimonial.text}</blockquote>
                  </div>
                </div>
                <div className='flex items-center gap-4'>
                  <Avatar className='!size-12 border border-stone-300'>
                    <AvatarImage
                      src={testimonial.image}
                      alt={`Portrait of ${testimonial.author}`}
                    />
                    <AvatarFallback>
                      {testimonial.author
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <span
                      id={`card-${testimonial.id}-title`}
                      className='block text-base font-semibold tracking-tight md:text-lg'
                    >
                      {testimonial.author}
                    </span>
                    <span className='block text-sm text-muted-foreground'>
                      {testimonial.jobTitle}
                    </span>
                  </div>
                </div>
              </CardTransformed>
            ))}
          </CardsContainer>
        </div>
      </ContainerScroll>
    </section>
  )
}

export default Testimonials
