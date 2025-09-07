'use client'

import { motion } from 'framer-motion'
import { 
  ShieldCheckIcon, 
  BoltIcon, 
  GlobeAltIcon, 
  CurrencyDollarIcon,
  UserGroupIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'

const features = [
  {
    icon: ShieldCheckIcon,
    title: 'Secure Blockchain',
    description: 'Built on secure blockchain technology with smart contract verification and transparent transactions.',
    color: 'from-green-400 to-emerald-500'
  },
  {
    icon: BoltIcon,
    title: 'Lightning Fast',
    description: 'Experience ultra-fast gameplay with minimal latency and instant NFT transactions.',
    color: 'from-yellow-400 to-orange-500'
  },
  {
    icon: GlobeAltIcon,
    title: 'Global Community',
    description: 'Join players from around the world in epic battles and collaborative tournaments.',
    color: 'from-blue-400 to-cyan-500'
  },
  {
    icon: CurrencyDollarIcon,
    title: 'Earn Rewards',
    description: 'Win valuable NFTs, tokens, and exclusive rewards through skill-based gameplay.',
    color: 'from-purple-400 to-pink-500'
  },
  {
    icon: UserGroupIcon,
    title: 'Team Battles',
    description: 'Form alliances and compete in team-based tournaments with strategic gameplay.',
    color: 'from-indigo-400 to-purple-500'
  },
  {
    icon: ChartBarIcon,
    title: 'Analytics Dashboard',
    description: 'Track your performance, analyze strategies, and climb the global leaderboards.',
    color: 'from-red-400 to-pink-500'
  }
]

export function FeaturesSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <h2 className="section-title text-gradient">
          Why Choose Arena Masters?
        </h2>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto">
          Experience the next generation of NFT gaming with cutting-edge features 
          designed for competitive players and collectors alike.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ y: -5 }}
            className="card card-hover group"
          >
            <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${feature.color} p-3 mb-4 group-hover:scale-110 transition-transform duration-300`}>
              <feature.icon className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-3 text-white group-hover:text-gradient transition-all duration-300">
              {feature.title}
            </h3>
            <p className="text-gray-400 leading-relaxed">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
