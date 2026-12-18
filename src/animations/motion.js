import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Register effects inside this scope so remounts and preference changes revert them.
export function useMotion(scope, setup, dependencies = []) {
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => setup(gsap))
    return () => media.revert()
  }, { scope, dependencies, revertOnUpdate: true })
}
