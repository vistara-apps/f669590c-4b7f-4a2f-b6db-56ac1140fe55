'use client'

import { motion } from 'framer-motion'
import { StarIcon, FireIcon } from '@heroicons/react/24/solid'

const nfts = [
  {
    id: 1,
    name: 'Cyber Warrior',
    price: '2.5 ETH',
    rarity: 'Legendary',
    image: 'https://via.placeholder.com/300x300/3B82F6/FFFFFF?text=Cyber+Warrior',
    stats: { power: 95, speed: 88, defense: 92 }
  },
  {
    id: 2,
    name: 'Mystic Mage',
    price: '1.8 ETH',
    rarity: 'Epic',
    image: 'https://via.placeholder.com/300x300/8B5CF6/FFFFFF?text=Mystic+Mage',
    stats: { power: 90, speed: 85, defense: 78 }
  },
  {
    id: 3,
    name: 'Shadow Assassin',
    price: '3.2 ETH',
    rarity: 'Legendary',
    image: 'https://via.placeholder.com/300x300/EF4444/FFFFFF?text=Shadow+Assassin',
    stats: { power: 88, speed: 98, defense: 75 }
  },
  {
    id: 4,
    name: 'Divine Guardian',
    price: '4.1 ETH',
    rarity: 'Mythic',
    image: 'https://via.placeholder.com/300x300/F59E0B/FFFFFF?text=Divine+Guardian',
    stats: { power: 92, speed: 80, defense: 99 }
  }
]

const rarityColors = {
  'Common': 'from-gray-400 to-gray-500',
  'Rare': 'from-blue-400 to-blue-500',
  'Epic': 'from-purple-400 to-purple-500',
  'Legendary': 'from-yellow-400 to-orange-500',
  'Mythic': 'from-pink-400 to-red-500'
}

export function NFTShowcase() {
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
          Featured NFT Collection
        </h2>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto">
          Discover powerful warriors, each with unique abilities and stunning artwork. 
          Collect, trade, and battle with the most sought-after NFTs in the arena.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {nfts.map((nft, index) => (
          <motion.div
            key={nft.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ y: -10, scale: 1.02 }}
            className="card card-hover group overflow-hidden"
          >
            {/* NFT Image */}
            <div className="relative mb-4 overflow-hidden rounded-lg">
              <img
                src={nft.image}
                alt={nft.name}
                className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${rarityColors[nft.rarity as keyof typeof rarityColors]} text-white`}>
                {nft.rarity}
              </div>
              <div className="absolute top-2 left-2 flex items-center space-x-1">
                <FireIcon className="w-4 h-4 text-orange-400" />
                <span className="text-xs font-semibold text-white">HOT</span>
              </div>
            </div>

            {/* NFT Info */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white group-hover:text-gradient transition-all duration-300">
                  {nft.name}
                </h3>
                <div className="flex items-center space-x-1">
                  <StarIcon className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm text-gray-300">4.8</span>
                </div>
              </div>

              {/* Stats */}
              <div className="space-y-2">
                {Object.entries(nft.stats).map(([stat, value]) => (
                  <div key={stat} className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 capitalize">{stat}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 h-1 bg-gray-700 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${value}%` }}
                          transition={{ duration: 1, delay: index * 0.1 }}
                          viewport={{ once: true }}
                          className="h-full bg-gradient-to-r from-primary-400 to-secondary-400"
                        />
                      </div>
                      <span className="text-white font-medium w-6">{value}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price and Action */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                <div>
                  <div className="text-sm text-gray-400">Price</div>
                  <div className="text-lg font-bold text-gradient">{nft.price}</div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary text-sm px-4 py-2"
                >
                  Buy Now
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        viewport={{ once: true }}
        className="text-center mt-12"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="btn-secondary text-lg px-8 py-3"
        >
          View All NFTs
        </motion.button>
      </motion.div>
    </section>
  )
}
