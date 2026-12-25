import type { GrainId } from '../data/grains'
import { asset } from './asset'

/** Both pictures of a grain as CSS variables. The style sheet picks the one that fits the light (.recipe__grain in shop.css, .grains__box in tools.css). */
export const grainPicture = (id: GrainId) => ({
  '--night': `url(${asset(`/photos/grain/${id}-night.avif`)})`,
  '--day': `url(${asset(`/photos/grain/${id}-day.avif`)})`,
})
