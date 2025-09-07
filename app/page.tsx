'use client'

import { motion } from 'framer-motion'
import { HeroSection } from '@/components/HeroSection'
import { FeaturesSection } from '@/components/FeaturesSection'
import { NFTShowcase } from '@/components/NFTShowcase'
import { StatsSection } from '@/components/StatsSection'
import { CTASection } from '@/components/CTASection'

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: 'easeOut' }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.2
    }
  }
}

export default function HomePage() {
  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="overflow-hidden"
    >
      {/* Hero Section */}
      <motion.section variants={fadeInUp}>
        <HeroSection />
      </motion.section>

      {/* Features Section */}
      <motion.section variants={fadeInUp} className="py-20">
        <FeaturesSection />
      </motion.section>

      {/* NFT Showcase */}
      <motion.section variants={fadeInUp} className="py-20 bg-gray-800/30">
        <NFTShowcase />
      </motion.section>

      {/* Stats Section */}
      <motion.section variants={fadeInUp} className="py-20">
        <StatsSection />
      </motion.section>

      {/* CTA Section */}
      <motion.section variants={fadeInUp} className="py-20 bg-gradient-to-r from-primary-900/50 to-secondary-900/50">
        <CTASection />
      </motion.section>
    </motion.div>
  )
}
